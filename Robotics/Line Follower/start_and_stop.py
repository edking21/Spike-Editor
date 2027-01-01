# start_and_stop.py 
#########################################################################
# 🛻 main
#########################################################################
async def main():

    # TODO: Set the target light, speed, and kp for the robot
    # Each robot is different, so these values may need to be adjusted accordingly.
    # target_light: color sensor reflected-light reading when over the line between dark and light.
    # speed:        how fast the robot moves.
    #               affects how quickly the robot responds to deviations from the line.
    # kp:           proportional gain for steering correction.
    #               increase kp to respond faster to deviations from the line.
    robot = LineFollow(target_light=49, speed=int(0.3 * 1100), kp=4.2)

    # TODO: Repeat the following loop until the robot returns to its withing 5 cm 
    #       of the starting position 
    for ctr in range(300): # number of times to repeat the loop

        # TODO: Set this millimeter threshold so the robot stops when the
        #       stanchion is within 10 cm of the wheels.
        if is_near(0):
            await robot.stop_motors()
            while True:

                # TODO: Fix this wait condition so the button is checked only
                #       after the stanchion is no longer within 10 cm.
                await runloop.until(lambda: is_near(0))
                await runloop.until(lambda: bool(button.pressed(button.LEFT)))
                runloop.sleep_ms(1000)

                # TODO: Fix this loop control so a left-button press exits the loop
                continue # continue will not stop the loop
            continue # dimmed means we never reach this line until the above is fixed

        # TODO: Set this threshold so the robot changes speed 
        #       when the stanchion is within 20 cm
        #       then choose a lower speed
        # NOTE: 0 is wrong.
        if is_near(0):
            robot.speed = int(0.2 * 1100)

        # Follow the line using the current speed and PID gain.
        await robot.follow_line()
        await runloop.sleep_ms(10) # pause briefly before checking the sensors again

    await robot.stop_motors()
##############################################################################
##############################################################################
##############################################################################
import sys, motor_pair, motor, runloop
import color, color_sensor, distance_sensor
from hub import port, button
from runloop import run, until
from time import sleep, sleep_ms

# Ports
motor_pair.pair(motor_pair.PAIR_1, port.C, port.D)
FORCE_PORT = port.A
DISTANCE_PORT = port.B
COLOR_PORT = port.F
ARM_MOTOR_PORT = port.E

# Constants
CM_TO_DEGREES = int(360/17.5)# degrees_wheel_diameter:360 cm_wheel_circumference:17.5
INCHES_TO_DEGREES = int(360/6.89)# degrees_wheel_diameter:360 inches_wheel_circumference:6.89
INCHES_TO_MILLIMETERS = int(25.4)# 1 inch = 25.4 millimeters

########################################################################
# ☀️ is the distance sensor seeing something close
########################################################################
def is_near(distance_threshold=200):# 200 milimeters (7.874 inches)
    distance = distance_sensor.distance(DISTANCE_PORT)
    if distance == -1:
        return False
    return distance <= distance_threshold


##############################################################################
# 🚙Class LineFollow
######################################################
class LineFollow:
    """A robot that can follow a line.

    This robot uses a light sensor to see the edge between the dark and light and automatically steers
    the wheels to stay over the edge by adjusting the motor speeds.

    Attributes:
        target_light (int): The desired light intensity the robot tries to stay on.
            Defaults to 60.
        speed (int): How fast the robot moves.
            Defaults to 180.
        kp (float): Proportional gain for steering correction.
            Defaults to 6.8.

    Args:
        target_light (int): The desired light intensity the robot tries to stay on.
            Defaults to 60.
        speed (int): How fast the robot moves.
            Defaults to 180.
        kp (float): Proportional gain for steering correction.
            Defaults to 6.8.

    Example:
        Basic usage example:

            line_follower = LineFollow(target_light=60, speed=180, kp=6.8)

            # Parent code controls the loop
            for i in range(100):
                await line_follower.follow_line()

    Note:
        - Target_light is computed from half the difference between the value returned from the sensor when positioning over the light then over the dark.
        - Higher speeds are mostly for competition runs.
        - kp is the gain in a PID controller.
        """

    def __init__(self, target_light=60, speed=180, kp=6.8):
        self.target_light = target_light
        self.speed = speed
        self.kp = kp
        self.iteration = 0
        motor.reset_relative_position(port.D, 0)
       

    async def follow_line(self):
        """Execute one iteration of line following behavior.

        This method performs a single iteration of the line following control loop.
        It reads the light sensor value, calculates steering correction using proportional
        control, and adjusts motor speeds accordingly. The parent code is responsible
        for calling this method repeatedly in a loop.

        The control algorithm works by:
        1. Reading light reflection from the color sensor
        2. Calculating error as (target_light - current_light)
        3. Applying proportional gain (kp) to generate steering correction
        4. Adjusting left/right motor speeds based on correction

        Motor behavior:
        - Left motor (port C): Runs in reverse direction (-speed)
        - Right motor (port D): Runs in forward direction (+speed)
        - Steering correction added or subtracted from left, added or subtracted from right

        Returns:
            None: Executes one control iteration and returns.

        Raises:
            Usually no errors, but the robot might have problems if the motors or sensors stop working properly.

        Note:
            - Color sensor must be set to reflection mode before calling this method.
            - Parent code should call this method repeatedly in a loop for continuous line following
            - Each call performs one sensor reading and motor speed adjustment
            - Debug information is printed each iteration showing sensor readings and calculated motor speeds

        Example:
            # Parent code controls the loop
            line_follower = LineFollow(60, 180, 6.8)

            # Run for specific number of iterations
            for i in range(100):
                await line_follower.follow_line()
                await sleep_ms(100)# Add delay between iterations

            # Or run indefinitely
            while True:
                await line_follower.follow_line()
                await sleep_ms(100)
        """

        light_intensity = color_sensor.reflection(COLOR_PORT)
        steering_correction = self.kp * (self.target_light - light_intensity)

        left_speed = self.speed + steering_correction
        right_speed = self.speed - steering_correction

        motor.run(port.C, -int(left_speed), acceleration=600) 
        motor.run(port.D, int(right_speed), acceleration=600) 

        cumulative_right_rotation = motor.relative_position(port.D)
        distance_traveled_cm = cumulative_right_rotation / 360 * 17.5

        self.debug_print(
            self.speed,
            distance_sensor.distance(DISTANCE_PORT) / 10.0,
            distance_traveled_cm
        )

        self.iteration += 1

    def debug_print(self, speed, distance_to_sensor, distance_traveled_cm):
        print("Iteration: {:4d} | Speed: {:3d} | Distance to Stanchion: {:7.1f} cm | Distance Traveled: {:7.1f} cm".format(
            self.iteration, speed, distance_to_sensor , distance_traveled_cm))

    async def stop_motors(self):
        motor.stop(port.C) 
        motor.stop(port.D) 

runloop.run(main())

