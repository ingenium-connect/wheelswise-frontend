"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  FieldPath,
  FieldValues,
  PathValue,
  UseFormReturn,
} from "react-hook-form";

/*
 * Page drafts: what the customer has typed or picked on a page, kept in the tab's
 * sessionStorage so that a reload brings the page back as it was.
 *
 * Mobile browsers reload the page when the customer switches "Desktop site" on or
 * off, and pull-to-refresh does the same. Without a draft, a reload empties every
 * field held only in React state, and the server render, which cannot see the
 * persisted stores, knows nothing of what was entered.
 *
 * A draft is only brought back when the page itself is loaded or reloaded. A page
 * the customer moves to inside the app starts afresh, as it always has, and its old
 * draft is dropped. sessionStorage belongs to the tab, so closing the tab drops
 * every draft, and so does logging out, which clears it.
 *
 * Never keep a password, one-time code or card number in a draft.
 */

const KEY_PREFIX = "page-draft:";

const subscribeToNothing = () => () => {};

/**
 * False while the server renders a page and while the browser hydrates it; true
 * once the page is live, and at once for anything that first appears after that,
 * such as the next page the customer moves to.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

const RestoreDraftsContext = createContext<boolean | null>(null);

/**
 * Decides, for the drafts inside it, whether they are brought back. For a part of
 * a page that only appears once the page's own restored draft calls for it, which
 * would otherwise count as arriving afresh and drop its draft.
 */
export const RestoreDrafts = RestoreDraftsContext.Provider;

/**
 * Whether this component came in with the page, because the page was loaded or
 * reloaded, rather than appearing when the customer moved to it inside the app.
 */
export function useLoadedWithPage(): boolean {
  const hydrated = useHydrated();
  // Settled by the first render: the one that hydrates the page, or a later one.
  const [loadedWithPage] = useState(!hydrated);
  return useContext(RestoreDraftsContext) ?? loadedWithPage;
}

function readDraft<T>(key: string): T | undefined {
  try {
    const raw = window.sessionStorage.getItem(KEY_PREFIX + key);
    return raw === null ? undefined : (JSON.parse(raw) as T);
  } catch {
    return undefined;
  }
}

function writeDraft(key: string, value: unknown) {
  try {
    if (value === undefined) {
      window.sessionStorage.removeItem(KEY_PREFIX + key);
    } else {
      window.sessionStorage.setItem(KEY_PREFIX + key, JSON.stringify(value));
    }
  } catch {
    // Storage full or blocked: the page still works, it just won't survive a reload.
  }
}

/** Drops the draft kept under `key`. */
export function clearPageDraft(key: string) {
  writeDraft(key, undefined);
}

/** Drops every draft whose key starts with `prefix`. */
export function clearPageDrafts(prefix: string) {
  try {
    const storage = window.sessionStorage;
    for (let i = storage.length - 1; i >= 0; i--) {
      const key = storage.key(i);
      if (key?.startsWith(KEY_PREFIX + prefix)) storage.removeItem(key);
    }
  } catch {
    // Nothing kept, then.
  }
}

/**
 * useState for something the customer types or picks on a page, kept as a page
 * draft under `key` so that a reload of the page brings it back. The value must
 * survive JSON.
 *
 * `restoreIf` can turn down a draft that no longer fits, such as a date now in
 * the past. It runs once, as the draft is read back after hydration.
 */
export function usePageDraft<T>(
  key: string,
  initial: T,
  { restoreIf }: { restoreIf?: (draft: T) => boolean } = {},
) {
  const loadedWithPage = useLoadedWithPage();
  const [value, setValue] = useState<T>(initial);
  // Until the draft has been read back, or dropped, `value` is only `initial`, and
  // writing it out would overwrite the draft before it is read.
  const [settled, setSettled] = useState(false);

  // Before paint, so a restored field never shows empty first.
  useLayoutEffect(() => {
    if (loadedWithPage) {
      const draft = readDraft<T>(key);
      if (draft !== undefined && (!restoreIf || restoreIf(draft))) {
        setValue(draft);
      }
    } else {
      clearPageDraft(key);
    }
    setSettled(true);
    // A draft is read back once, when the component first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (settled) writeDraft(key, value);
  }, [key, value, settled]);

  const clear = useCallback(() => clearPageDraft(key), [key]);

  return [value, setValue, clear] as const;
}

/**
 * Keeps the named top-level fields of a react-hook-form form as a page draft under
 * `key`, and puts them back into the form when the page is reloaded. Leave
 * password and one-time code fields out. Returns a function that drops the draft.
 */
export function useFormDraft<TValues extends FieldValues>(
  key: string,
  form: UseFormReturn<TValues>,
  fields: readonly FieldPath<TValues>[],
) {
  const loadedWithPage = useLoadedWithPage();

  useLayoutEffect(() => {
    if (loadedWithPage) {
      const draft = readDraft<Record<string, unknown>>(key);
      for (const field of fields) {
        if (draft && field in draft) {
          form.setValue(
            field,
            draft[field] as PathValue<TValues, typeof field>,
          );
        }
      }
    } else {
      clearPageDraft(key);
    }

    const subscription = form.watch((values) => {
      const kept: Record<string, unknown> = {};
      for (const field of fields) {
        kept[field] = (values as Record<string, unknown>)[field];
      }
      writeDraft(key, kept);
    });
    return () => subscription.unsubscribe();
    // A draft is read back once, when the form first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useCallback(() => clearPageDraft(key), [key]);
}
