# Content packages

## Directory package

Create a folder at `content/posts/<post-id>/` containing:

```text
post.json
assets/
  image.webp
```

References inside `post.json` use package-relative paths such as `assets/image.webp`. During the build, assets receive deterministic hashed public names.

## ZIP package

Alternatively, place a ZIP in `content/packages/`. Its root must contain `post.json`; assets belong in `assets/`. Do not wrap these in another directory.

Run `npm run content:validate` before committing. A post may contain `ko`, `en`, or both, but it must contain at least one locale.

See the sample in `content/posts/welcome/post.json` for the schema and supported section types.

