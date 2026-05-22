# ModelRadar Data

The open dataset behind **[ModelRadar](https://modelradar.embervalue.com)** — a
tracker of LLM API model deprecations, retirement dates, and successors across
OpenAI, Anthropic, Google, xAI, Mistral, Cohere, and DeepSeek.

This repository is the community-maintained record of that data. Spotted a
wrong date or a missing model? **[Open a pull request](CONTRIBUTING.md)** — it
is the fastest way to fix it for everyone who relies on ModelRadar.

## Files

- **`models.yaml`** — every tracked model and its lifecycle: status,
  deprecation and retirement dates, recommended successor, source link.
  This is the human-edited source — **edit this file to contribute**.
- **`events.yaml`** — change events not derivable from a model's lifecycle.
- **`models.json`** — a generated, machine-readable snapshot of the dataset
  (rebuilt from `models.yaml`; do not edit by hand). The
  [ModelRadar CLI](https://github.com/alexanderkatsovych/modelradar-cli)
  reads this file.

## Model schema

Each entry under `models:`:

| Field | Required | Notes |
|---|---|---|
| `id` | yes | Stable slug, `provider/model` (e.g. `anthropic/claude-3-opus`). |
| `provider` | yes | `openai` · `anthropic` · `google` · `xai` · `mistral` · `cohere` · `deepseek` · `meta` · `amazon`. |
| `name` | yes | Human-readable name. |
| `status` | yes | `active` · `deprecated` · `retired`. |
| `api_id` | no | The exact API model string developers send. |
| `released_on` | no | ISO date `YYYY-MM-DD`. |
| `deprecated_on` | no | ISO date the model was marked deprecated. |
| `retires_on` | no | ISO date API access ends. |
| `successor` | no | `id` of the recommended replacement. |
| `context_window` | no | Tokens. |
| `source_url` | yes | The official page backing this entry. |
| `verified` | no | `true` once confirmed against `source_url`. |
| `notes` | no | Short free text. |

Note: `id` is unique, but `api_id` is **not** — providers with rolling alias
endpoints (e.g. DeepSeek's `deepseek-chat`) point several lifecycle entries at
one API string.

### Generated fields (`models.json` only)

`models.json` also carries pricing and freshness metadata layered on from the
OpenRouter catalogue. Treat these as **optional** — they are absent for any
model without an OpenRouter match:

| Field | Notes |
|---|---|
| `price_input` / `price_output` | USD per 1M tokens. |
| `knowledge_cutoff` | Training-data cutoff date, when published. |
| `last_checked` | ISO date the pricing/metadata was last refreshed. |

## How ModelRadar uses this data

ModelRadar turns this dataset into a free, always-current
[deprecation calendar](https://modelradar.embervalue.com), a JSON API, and
email alerts. Live pricing and other metadata are layered on separately from
the OpenRouter catalogue.

## License

This data is licensed **CC BY 4.0** — free to use, including commercially,
with attribution. See [LICENSE](LICENSE).
