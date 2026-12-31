# Line Counter
import color_sensor, distance_sensor, motor_pair, runloop
from hub import color, light, light_matrix, port
from runloop import run

DRIVE_PAIR = motor_pair.PAIR_1
COLOR_PORT = port.F
DISTANCE_PORT = port.B
STOP_DISTANCE_MM = 150

blue_count = 0
green_count = 0
yellow_count = 0
last_color = None
should_stop = False


def is_near():
    distance = distance_sensor.distance(DISTANCE_PORT)
    return distance != -1 and distance <= STOP_DISTANCE_MM


async def count_color_lines():
    global blue_count, green_count, yellow_count, last_color

    while not should_stop:
        current_color = color_sensor.color(COLOR_PORT)

        if current_color in (color.BLUE, color.GREEN, color.YELLOW):
            if current_color != last_color:
                light.color(light.POWER, current_color)
                if current_color == color.BLUE:
                    blue_count += 1
                elif current_color == color.GREEN:
                    green_count += 1
                elif current_color == color.YELLOW:
                    yellow_count += 1
                last_color = current_color
        else:
            last_color = None

        await runloop.sleep_ms(50)


async def watch_for_hand_wave():
    global should_stop

    while not should_stop:
        if is_near():
            motor_pair.stop(DRIVE_PAIR)
            should_stop = True
            print("Blue:{:2d} Green:{:2d} Yellow:{:2d}".format(
                blue_count,
                green_count,
                yellow_count
            ))
            await show_counts()
            break
        await runloop.sleep_ms(50)


async def show_counts():
    counts = (
        (color.BLUE, "BLUE", blue_count),
        (color.GREEN, "GREEN", green_count),
        (color.YELLOW, "YELLOW", yellow_count),
    )

    for display_color, name, count in counts:
        light.color(light.POWER, display_color)
        light_matrix.write(name)
        await runloop.sleep_ms(1000)
        light_matrix.write(str(count))
        await runloop.sleep_ms(2000)


async def main():
    motor_pair.pair(DRIVE_PAIR, port.C, port.D)

    # TODO: Adjust steering and velocity until the 
    #   Driving Base follows the 75 cm circle.
    motor_pair.move(DRIVE_PAIR, -11, velocity=300)

    run(count_color_lines(), watch_for_hand_wave())


runloop.run(main())
