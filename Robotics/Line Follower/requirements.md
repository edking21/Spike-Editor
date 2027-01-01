    # This challenge requires students to apply a basic line-follower program
    # to maneuver around a 30 cm sided double diamond layout, with two planned
    # speed adjustments and stops. To complete this challenge:

    # 1. Starting at a minimum of 30% speed, the robot follows all eight
    # sides of the 30 cm sided double diamond layout and finishes where it
    # starts. The robot may start anywhere on the layout. Note: blue
    # painters tape will be used for the course layout.
    
    # 2. Two "distance sensor stanchions" will be placed at the end of one
    # of the 30 cm sides on the layout by the judge. When the robot turns
    # the corner, entering a 30 cm side, and comes within 20 cm of a
    # stanchion, the robot must reduce its speed to 20% but continue
    # traveling towards the stanchion. When the robot comes within 10 cm of
    # the stanchion, the robot will stop. The judge will then remove the
    # stanchion and the student can then restart the robot to continue on
    # its path.

    # Coding Hint:
```python

    # TODO: Set the target light, speed, and kp for the robot
    # Each robot is different, so these values may need to be adjusted accordingly.
    # target_light: color sensor reflected-light reading when the light from the color sensor is
    #               over the line between dark and light.
    # speed: how fast the robot moves.
    #        affects how quickly the robot responds to deviations from the line.
    # kp: proportional gain for steering correction.
    #     increase kp to respond faster to deviations from the line.
    robot = LineFollow(target_light=49, speed=int(0.3 * 1100), kp=4.6)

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

        # Follow the line using the current speed and proportional gain.
        await robot.follow_line()
        await runloop.sleep_ms(10) # pause 10 milliseconds before checking the sensors 
```

    # 3. The robot can start at any point on the layout, but must stop
    # within 5 cm of its starting point after following the entire layout.

