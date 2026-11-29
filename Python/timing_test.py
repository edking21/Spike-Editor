import time, runloop # pyright: ignore[reportMissingImports]

async def test_runloop_timing():
    start = time.ticks_ms()
    count = 0
    
    def counter():
        nonlocal count
        count += 1
        return count > 50  # Stop after ~50 checks
    
    await runloop.until(counter)
    end = time.ticks_ms()
    
    duration = end - start
    frequency = (count / duration) * 1000  # checks per second
    print("Runloop ran {} checks in {}ms".format(count, duration))
    print("Frequency: ~{:.0f} checks/second".format(frequency))