import asyncio
from ollama import AsyncClient
from pathlib import Path
from io import BytesIO
from PIL import Image

FACE_ANALYZER_PROMPT = (
    Path(__file__).resolve().parent / "prompts" / "FACE_ANALYZER_PROMPT.txt"
).read_text(encoding="utf-8")
TEST_IMAGE = (
    Path(__file__).resolve().parent / "images" / "aurelia-landing.webp"
).read_bytes()


def tile_image(image: bytes, size: int = 900, overlap: int = 100) -> list[bytes]:
    img = Image.open(BytesIO(image)).convert("RGB")
    width, height = img.size
    step = size - overlap

    xs = list(range(0, max(width - size, 0) + 1, step))
    ys = list(range(0, max(height - size, 0) + 1, step))
    if xs[-1] + size < width:
        xs.append(width - size)
    if ys[-1] + size < height:
        ys.append(height - size)

    tiles = []
    for y in ys:
        for x in xs:
            buffer = BytesIO()
            img.crop((x, y, x + size, y + size)).save(buffer, format="JPEG", quality=95)
            tiles.append(buffer.getvalue())
    return tiles


async def image_process(images: list[bytes]):

    stream = await AsyncClient().chat(
        model="gemma4:e4b",
        messages=[
            {"role": "system", "content": FACE_ANALYZER_PROMPT},
            {
                "role": "user",
                "content": "What skin concerns do you see on this face?",
                "images": images,
            },
        ],
        think=True,
        stream=True,
        options={"temperature": 0, "seed": 1},
        keep_alive="30m",
    )

    async for chunk in stream:
        if chunk is not None:
            yield chunk.message.content
            if chunk.done:
                print(chunk.prompt_eval_count)
                print(f"{(chunk.prompt_eval_duration / 1_000_000):.3f} ms")


async def main():

    tiles = tile_image(TEST_IMAGE, size=900, overlap=100)

    async for text in image_process(tiles):
        if text is not None:
            print(text, flush=True, end="")


if __name__ == "__main__":
    asyncio.run(main())
