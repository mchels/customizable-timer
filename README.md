# Customizable Timer

This repo contains a static website with a customizable timer. The site demonstrates how to use
executable specifications to ensure code and behavior are anchored to specifications. This is
especially relevant when using coding agents as discussed in
[Why are executable specifications not a bigger deal for LLMs](https://morten.hels.dk/why-are-executable-specifications-not-a-bigger-deal-for-llms.html).

See [CUCUMBER_AGENT_INSTRUCTIONS.md](./CUCUMBER_AGENT_INSTRUCTIONS.md) for coding agent
instructions on how to write cucumber executable specifications.

See the `features` folder for the executable specifications themselves. E.g.,
[timer-configuration.feature](features/timer-configuration.feature) for specs related to
configuring the timer. The associated test steps are in
[timer-configuration-steps.ts](features/step_definitions/timer-configuration-steps.ts).

The code is copied from a private repository that has other functionality as well so there are
redundant files in the repo and tests may not all work.

## Install

```
make install
```

## Run

```
make build && make serve
```

## Test

```
make test-cucumber
```
