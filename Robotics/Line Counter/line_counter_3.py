# Line Counter
import color, color_sensor, distance_sensor, motor_pair, runloop
from hub import light, light_matrix, port
from runloop import run

DRIVE_PAIR = motor_pair.PAIR_1
COLOR_PORT = port.F
DISTANCE_PORT = port.B
STOP_DISTANCE_MM = 150
DRIVE_VELOCITY = 200
WHEEL_CIRCUMFERENCE_CM = 17.5
COLOR_STRIP_WIDTH_CM = 2.5
# TODO 1: Calculate the distance traveled in one second.
distance_per_second_cm = 0

# TODO 2: Calculate the seconds needed to pass one color strip.
line_clear_delay_seconds = 0

# TODO 3: Convert seconds to milliseconds.
# Remember to add 1 millisecond so the robot clears the strip.
LINE_CLEAR_DELAY_MS = 0

should_stop = False


def is_near():
    distance = distance_sensor.distance(DISTANCE_PORT)
    return distance != -1 and distance <= STOP_DISTANCE_MM


class LineCounter:
    def __init__(self):
        self.counts = {
            color.BLUE: 0,
            color.GREEN: 0,
            color.YELLOW: 0,
        }

    async def count_color_lines(self):
        while not should_stop:
            current_color = color_sensor.color(COLOR_PORT)

            if current_color in self.counts:
                light.color(light.POWER, current_color)
                self.counts[current_color] += 1
                # TODO 4: Explain why the program waits here before
                # checking the Color Sensor again.
                await runloop.sleep_ms(LINE_CLEAR_DELAY_MS)
            else:
                await runloop.sleep_ms(20)

    async def show_counts(self):
        colors = (
            (color.BLUE, "BLUE"),
            (color.GREEN, "GREEN"),
            (color.YELLOW, "YELLOW"),
        )

        for display_color, name in colors:
            light.color(light.POWER, display_color)
            light_matrix.write(name)
            await runloop.sleep_ms(1000)
            light_matrix.write(str(self.counts[display_color]))
            await runloop.sleep_ms(2000)


line_counter = LineCounter()


async def watch_for_hand_wave():
    global should_stop

    while not should_stop:
        if is_near():
            motor_pair.stop(DRIVE_PAIR)
            should_stop = True
            print("Blue:{:2d} Green:{:2d} Yellow:{:2d}".format(
                line_counter.counts[color.BLUE],
                line_counter.counts[color.GREEN],
                line_counter.counts[color.YELLOW]
            ))
            await line_counter.show_counts()
            break
        await runloop.sleep_ms(50)


async def main():
    motor_pair.pair(DRIVE_PAIR, port.C, port.D)
    motor_pair.move(DRIVE_PAIR, -11, velocity=DRIVE_VELOCITY)

    run(line_counter.count_color_lines(), watch_for_hand_wave())


runloop.run(main())
