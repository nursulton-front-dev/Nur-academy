import { useEffect, useState } from 'react';
import { fetchAsset } from '../../../lib/geografiyaPackageC';

export interface AssetState {
  url: string | null;
  filename: string | null;
  error: string | null;
}

/** Resolves 'asset:<id>' through the signed-in, RLS-checked course_documents table. */
export function useAsset(ref: string | null | undefined): AssetState {
  const [state, setState] = useState<AssetState>({ url: null, filename: null, error: null });
  useEffect(() => {
    if (!ref?.startsWith('asset:')) {
      setState({ url: ref ?? null, filename: null, error: null });
      return;
    }
    let active = true;
    setState({ url: null, filename: null, error: null });
    fetchAsset(ref)
      .then((a) => active && setState({ url: a.url, filename: a.filename, error: null }))
      .catch((e: unknown) => active && setState({ url: null, filename: null, error: e instanceof Error ? e.message : 'Material yuklanmadi' }));
    return () => {
      active = false;
    };
  }, [ref]);
  return state;
}
