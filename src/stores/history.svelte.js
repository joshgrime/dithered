export let historyState = $state({
  past: [],
  future: [],
  maxHistory: 50,
});

export function pushHistory(paramsState, historyState) {
  historyState.past.push(JSON.parse(JSON.stringify(paramsState)));
  if (historyState.past.length > historyState.maxHistory) {
    historyState.past.shift();
  }
  historyState.future = [];
}

export function undo(paramsState, historyState) {
  if (historyState.past.length === 0) return;

  historyState.future.push(JSON.parse(JSON.stringify(paramsState)));
  const previousState = historyState.past.pop();

  Object.assign(paramsState, previousState);
}

export function redo(paramsState, historyState) {
  if (historyState.future.length === 0) return;

  historyState.past.push(JSON.parse(JSON.stringify(paramsState)));
  const nextState = historyState.future.pop();

  Object.assign(paramsState, nextState);
}
