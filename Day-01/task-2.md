# Task 2 — Temperature Prediction and Settings Matching

## Experiment record and configuration

- **Original limitation (preserved):** The ChatGPT web interface originally used did not expose Temperature or Top-P controls.
- **Measured local run (`2026-12-28T21:03+02:00`):** Executed against **Ollama `v0.40.26`** (`http://localhost:11434/api/generate`), model `qwen2.5:1.5b`, `stream: false`, with `options.temperature` set explicitly to `0.0` and `0.7`.

Prompt: `What is the capital of France?`

| Run | Temperature 0.0 | Temperature 0.7 |
|---|---|---|
| 1 | `The capital of France is Paris.` | `The capital of France is Paris.` |
| 2 | `The capital of France is Paris.` | `The capital of France is Paris.` |
| 3 | `The capital of France is Paris.` | `The capital of France is Paris.` |
| 4 | `The capital of France is Paris.` | `The capital of France is Paris.` |
| 5 | `The capital of France is Paris.` | `The capital of France is Paris.` |

**Observed result:** At both `temperature = 0.0` and `temperature = 0.7`, `qwen2.5:1.5b` returned the exact same output (`The capital of France is Paris.`) across all 5 runs. No output variation was observed on this short factual prompt in this sample of 10 runs, though a larger sample or a more open-ended prompt could still show variation at `0.7`. Temperature does not guarantee correctness.

## Match each setting

1. **Temperature → (b)** Controls randomness of the output.
2. **Top-P → (c)** Nucleus sampling: limits token selection to a cumulative probability threshold.
3. **Max Tokens → (a)** Limits the maximum length of the generated response.

## Why Top-P and Temperature are not the same

Temperature changes how sharply or evenly the model samples among candidate tokens, while Top-P restricts the candidate pool to tokens whose cumulative probability reaches a chosen threshold. They both affect sampling, but they apply different controls.

## When variation is useful or harmful

- **Useful:** brainstorming alternative names, drafting several creative directions, or generating varied examples.
- **Harmful:** extracting a fixed field, classifying a support ticket against a strict schema, or producing machine-parsed JSON where consistency matters.

## Interaction check: Temperature = 0 and Top-P = 0.1

A very low temperature already strongly favors the highest-probability token, while a Top-P of 0.1 narrows the candidate pool further. The result is likely to be highly constrained and repetitive, but neither setting guarantees that the answer is factually correct.

## Evidence status

- **Task 2 overall status:** **Completed** (`2026-12-28T21:03+02:00`).
- Settings matches: Completed.
- Conceptual explanation: Completed.
- Five-run temperature experiment (`0.0` vs `0.7`): Completed (`2026-12-28T21:03+02:00`) via local Ollama (`v0.40.26`, `qwen2.5:1.5b`, `http://localhost:11434/api/generate`). All 10 actual outputs are recorded above.
