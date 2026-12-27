import { useEffect, useState } from 'preact/hooks';

export interface Disposable {
  dispose(): void;
}

export interface AsyncResource<Resource> {
  readonly resource: Resource | null;
  readonly hasFailed: boolean;
}

export function useAsyncResource<Resource extends Disposable>(
  open: () => Promise<Resource>,
): AsyncResource<Resource> {
  const [state, setState] = useState<AsyncResource<Resource>>({ resource: null, hasFailed: false });
  useEffect(() => {
    let isMounted = true;
    let opened: Resource | null = null;
    open().then(
      (resource) => {
        if (!isMounted) return resource.dispose();
        opened = resource;
        setState({ resource, hasFailed: false });
      },
      (error: unknown) => {
        console.error(error);
        if (isMounted) setState({ resource: null, hasFailed: true });
      },
    );
    return () => {
      isMounted = false;
      opened?.dispose();
    };
  }, []);
  return state;
}
