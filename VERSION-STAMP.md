# version.txt is a deploy stamp, not a commit

The date in `version.txt` is reliable, for example `2026-12-21T10:59:25Z`. The hash next to it is not a git sha.

An unchanged hash does not mean the deploy did not happen: the date moves on every deploy, the hash does not move when a deploy only touches files outside the build's inputs.

`a4dfbdf7d8dd` does not resolve as a commit, and GitHub's compare of `efd3b4563d9d...a4dfbdf7d8dd` returns "There isn't anything to compare".

The commit behind the 21 Dec deploy is `cc41562` ("Studio data refresh"), which touched one file, `lib/studio-data.json`.

To line a deploy up against a commit, read the repository's commit list, not this hash.
