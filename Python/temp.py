from hub import light_matrix, button # pyright: ignore[reportMissingImports]
import runloop # pyright: ignore[reportMissingImports]

def pressed():
 return button.pressed(button.LEFT) 

async def main():

    await runloop.until(pressed)
    light_matrix.show_image(light_matrix.IMAGE_YES)

runloop.run(main())
