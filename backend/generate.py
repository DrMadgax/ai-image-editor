import sys
import json
import torch
import timm
from PIL import Image
from torchvision import transforms

from diffusers import (
    StableDiffusionPipeline,
    StableDiffusionInpaintPipeline,
    StableDiffusionImg2ImgPipeline,
    DPMSolverMultistepScheduler
)

# ---------------- CONFIG ---------------- #
MODEL_PATH = "models/realisticVision.safetensors"

INPUT_IMAGE = "input.png"
MASK_IMAGE = "mask.png"

OUTPUT_GEN = "generated.png"
OUTPUT_EDIT = "final.png"

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# 🔥 HARD-CODED (from your training)
ARCH = "efficientnet_b0"
IMAGE_SIZE = 224

MEAN = [0.485, 0.456, 0.406]
STD  = [0.229, 0.224, 0.225]

# 🔥 YOUR ACTUAL CLASSES (from dataset)
ROOM_CLASSES = [
    "bathroom",
    "bedroom",
    "dining",
    "kitchen",
    "living",
    "terrace"
]
STYLE_CLASSES = [
    "asian",
    "contemporary",
    "modern",
    "rustic",
    "traditional",
    "tropical"
]


# ---------------- LOAD MODEL ---------------- #
def load_model(path, classes):
    model = timm.create_model(
        ARCH,
        pretrained=False,
        num_classes=len(classes)
    ).to(device)

    state_dict = torch.load(path, map_location=device)
    model.load_state_dict(state_dict)

    model.eval()
    return model


room_model = load_model("models/room_type_model.pth", ROOM_CLASSES)
style_model = load_model("models/style_model.pth", STYLE_CLASSES)


# ---------------- TRANSFORM ---------------- #
transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(MEAN, STD)
])


# ---------------- GENERATE ---------------- #
def generate_room(prompt):

    pipe = StableDiffusionPipeline.from_single_file(
        MODEL_PATH,
        torch_dtype=torch.float16
    ).to("cuda")

    pipe.scheduler = DPMSolverMultistepScheduler.from_config(
        pipe.scheduler.config,
        use_karras_sigmas=True
    )

    prompt = prompt + "photorealistic, ultra-high defination"

    image = pipe(
        prompt=prompt,
        negative_prompt="people, human, face, text, watermark",
        num_inference_steps=30,
        guidance_scale=6,
        height=768,
        width=768
    ).images[0]

    image.save(OUTPUT_GEN)


# ---------------- EDIT ---------------- #
def edit_room(prompt):

    inpaint_pipe = StableDiffusionInpaintPipeline.from_single_file(
        MODEL_PATH,
        torch_dtype=torch.float16
    ).to("cuda")

    inpaint_pipe.scheduler = DPMSolverMultistepScheduler.from_config(
        inpaint_pipe.scheduler.config,
        use_karras_sigmas=True
    )

    img2img_pipe = StableDiffusionImg2ImgPipeline(**inpaint_pipe.components)

    image = Image.open(INPUT_IMAGE).convert("RGB").resize((768, 768))

    try:
        mask = Image.open(MASK_IMAGE).convert("RGB").resize((768, 768))
    except:
        mask = Image.new("RGB", (768, 768), (255, 255, 255))

    # Step 1: Inpaint
    inpaint_result = inpaint_pipe(
        prompt=prompt,
        image=image,
        mask_image=mask,
        guidance_scale=7,
        num_inference_steps=60,
        strength=0.8
    ).images[0]

    final_result = inpaint_pipe(
        prompt=prompt,
        image=inpaint_result,
        mask_image=mask,
        guidance_scale=7,
        num_inference_steps=40,
        strength=0.65
    ).images[0]

    final_result.save(OUTPUT_EDIT)


# ---------------- ANALYZE ---------------- #
def predict(image_path):

    image = Image.open(image_path).convert("RGB")
    tensor = transform(image).unsqueeze(0).to(device)

    with torch.no_grad():
        room_out = room_model(tensor)
        style_out = style_model(tensor)


    room_idx = torch.argmax(room_out, dim=1).item()
    style_idx = torch.argmax(style_out, dim=1).item()

    return {
        "room_type": ROOM_CLASSES[room_idx],
        "style": STYLE_CLASSES[style_idx]
    }


def analyze_room():
    result = predict(INPUT_IMAGE)
    print(json.dumps(result))


# ---------------- MAIN ---------------- #
if __name__ == "__main__":

    mode = sys.argv[1] if len(sys.argv) > 1 else "generate"
    prompt = sys.argv[2] if len(sys.argv) > 2 else ""

    if mode == "generate":
        generate_room(prompt)

    elif mode == "edit":
        edit_room(prompt)

    elif mode == "analyze":
        analyze_room()