# Hello World for the ZX Spectrum Next

[![Build and test in JNEXT](https://github.com/aunitt/zx-next-hello-world/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/aunitt/zx-next-hello-world/actions/workflows/ci.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

How do you test a ZX Spectrum Next program in GitHub Actions? This small C example builds a `.nex` with [z88dk](https://github.com/z88dk/z88dk), runs it in [JNEXT](https://github.com/jorgegv/jnext) and checks both the screen and a byte in memory. The same `make test` command runs locally and in CI.

Press **SPACE** to change the greeting. Reload the program to start again.

| Waiting for SPACE | After pressing SPACE |
| :---: | :---: |
| ![Hello, World! with a prompt to press SPACE](https://github.com/user-attachments/assets/081d3ad1-3da0-4e2e-82e4-4d039cabf313) | ![Hello, Spectrum Next! in green](https://github.com/user-attachments/assets/2c2a99df-2e4c-455a-9df5-584d89b4b73c) |

Open the [screenshot report from an example pull request](https://github.com/aunitt/zx-next-hello-world/pull/2/artifacts/1) and select **Preview** to zoom in.

## Use this template

Choose [Use this template](https://github.com/aunitt/zx-next-hello-world/generate) on GitHub to start your own project. In your README, update the build badge and Actions links to point to your repository. The [workflow](.github/workflows/ci.yml) runs on every branch push and on pull requests into `main`.

To see a visual regression, change one letter in [the greeting](src/hello.c) on a branch and open a pull request. The screen comparison should fail. Inspect the captured image, then restore the letter and push again.

## Try it without compiling

1. Install [JNEXT](https://github.com/jorgegv/jnext/releases).
2. Sign in to GitHub, open a successful [workflow run](https://github.com/aunitt/zx-next-hello-world/actions/workflows/ci.yml) and download the **hello** artifact.
3. Unzip it and open `hello.nex` in JNEXT. You can also run `jnext --no-sdcard --load hello.nex` from the directory containing the file.

The program includes an 8×8 font and reads the keyboard directly. The emulator tests need neither a ROM nor an SD card image.

## Build and run

Use a POSIX shell with GNU Make. Follow the [z88dk installation guide](https://github.com/z88dk/z88dk/wiki/installation) and choose a build with zsdcc. Put z88dk’s `bin` directory and GNU `m4` on your `PATH`, then set `ZCCCFG` to z88dk’s `lib/config` directory. Run `zcc` to check the compiler banner.

From the repository root, run the commands you need.

| Command | Result |
| --- | --- |
| `make` | Builds `build/hello.nex` and the matching `build/hello.map` symbol file. |
| `make run` | Builds and opens the program in JNEXT. |
| `make test` | Builds and runs both tests in JNEXT without a window. |
| `make clean` | Removes the generated `build/` directory. |

For running and testing, put `jnext` on your `PATH` or pass its location to Make, for example `make test JNEXT="/path/to/jnext"`. The [CI workflow](.github/workflows/ci.yml) pins the [zx-next-ci](https://github.com/aunitt/zx-next-ci) image by digest. It includes z88dk and JNEXT for Linux AMD64 and ARM64.

To run both tests with Docker, use this command from the repository root. Docker writes the program and screenshots to the local `build/` directory.

```sh
docker run --rm --network none --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$PWD:/src" ghcr.io/aunitt/zx-next-ci:0.1.3 make test
```

## What the tests check

Both tests compare the opening screen with a saved Spectrum screen and read `greeting_state` using the symbol file. One test leaves the keyboard alone. The other presses and releases SPACE. At the same point in each run, JNEXT checks the screen and state again. This catches a program that advances on a timer.

Local screenshots appear in `build/`. Each CI run saves logs and available PNGs in **test-results**, including on failure. Only a passing run publishes **hello**.

## Review screenshots on a pull request

Open **Artifacts → JNEXT screenshots → Preview** on the pull request. Select an image to enlarge it. Check that the initial and idle screens match and that SPACE changes the greeting. A new run updates the same report, so check the commit shown above the images.

In the same tab, **JNEXT downloads** links to the workflow run, logs and available screenshots. A passing run also links to the tested program.

If the tab is missing, [enable Pull Request Artifacts](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/adding-artifacts-to-a-pull-request). For fork and Dependabot pull requests, download **test-results** from the Actions run instead.

## Licence

[MIT](LICENSE). The program uses z88dk’s runtime and Clairsys font. See the [z88dk licence](https://github.com/z88dk/z88dk/blob/master/LICENSE).
