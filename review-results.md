# Review results

## Review: 01 - Hello Docker — 2026-12-05

- Prompt: [01-hello-docker.prompt.md](D:/docker-shorts/prompts/01-hello-docker.prompt.md)
- Script: [01-hello-docker.script.json](D:/docker-shorts/content/01-hello-docker.script.json)
- Chapter README: [README.md](D:/Code/learn-docker-with-node/01-hello-docker/README.md)
- Overall: Changes required

### Findings

1. **Medium — Hook requirement — `concept` line.** The prompt requires the first line to be a hook based on a problem or surprise. The first line, "An image is a snapshot of your app. A container is that image, running.", is an introductory definition rather than a hook. Replace it with a short problem or surprise such as a claim that code works locally but can fail in another environment.

2. **Medium — Unsupported product claim — `next` line.** The script says, "Next up, sharing this image through Docker Hub." The selected chapter README says only that the next stage shares the image "via a registry." Docker Hub is not named in the selected chapter evidence, so this narrows the next-stage claim beyond the verified source. Replace "Docker Hub" with "a registry" unless Docker Hub is confirmed in the selected next-stage README or source material.

3. **Suggestion — Lesson ordering — `from` through `build` lines.** The selected README proceeds from the local check to building and running the container, while the script explains Dockerfile internals before it shows `docker build` and `docker run`. This is understandable, but it departs from the prompt's "teach in the README order" requirement. Move or tighten the Dockerfile scenes so the build and run sequence follows the README's containerization order, or add the build/run sequence before the internals.

### Checks

- **Prompt compliance:** 11 lines, 147 narrated words, and IDs are unique and valid. The line word counts are all within 8-25 words. The first line and the next-stage claim need correction; the requested 110-150 word and 8-12 line limits pass. Headings observed are under 8 words. The prompt's lower and upper narration limits pass.
- **Factual grounding:** PASS for the image/container distinction, local `npm install` and `node main.js` flow, port 8000 mapping, Dockerfile `FROM`, `WORKDIR`, package copy, `npm ci`, `EXPOSE 8000`, `CMD`, rebuild behavior, and next-stage path. The Docker Hub naming in `next` is unverified against the selected chapter README.
- **Coverage:** The script covers the core concepts, local verification, Dockerfile basics, build/run, port mapping, and rebuild behavior. It does not cover custom names, cleanup, or Docker Desktop, but those omissions are not blocking for a short 60-80 second explainer.
- **Script structure:** PASS. Top-level fields `series`, `ep`, and `voice` are present, scenes use supported templates, code line highlights refer to real instruction lines, and the final line identifies the next stage. The top-level `rate` field is extra to the prompt's example but was not treated as a factual or blocking error.
