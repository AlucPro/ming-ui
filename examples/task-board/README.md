# Task board

Run the example against the packages built from this checkout. From the repository root, after `pnpm install --frozen-lockfile`:

```sh
pnpm pack:ui
demo=$(mktemp -d)
cp -R examples/task-board/. "$demo/"
mkdir -p "$demo/vendor"
cp artifacts/alucpro-ming-ui-core-0.2.1.tgz artifacts/alucpro-ming-ui-react-0.2.1.tgz "$demo/vendor/"
cd "$demo"
pnpm install
pnpm exec vite
```

Search for `t3`, select **Rotate storage keys**, then click **Go offline** and **Refresh**. You can still search the cached list. Click **Go online**, then **Retry**. The last check moves from 10:24 to 10:25. The task itself still says **Failed** because Retry only refreshes the list.

The six tasks, clock and network switch are simulated. No server or credentials are required.
