import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { boutiques as seedBoutiques, currentBoutiqueId, credits as seedCredits, type Boutique } from '../data/config';
import { seedProducts, countWords, DESC, type Product, type ProductStatus } from '../data/products';

/** Coûts en crédits des générations. */
export const COST = { text: 5, image: 10 } as const;

export type Toast = { id: number; message: string; tone: 'info' | 'success' | 'error' };

export type Generation = {
  id: string;
  productId: string;
  productTitle: string;
  boutiqueId: string;
  kind: 'text' | 'image';
  cost: number;
  status: 'done';
};

type State = {
  boutiques: Boutique[];
  currentBoutiqueId: string;
  products: Product[];
  credits: number;
  generations: Generation[];
};

type Store = State & {
  currentBoutique: Boutique;
  toasts: Toast[];
  // boutique
  selectBoutique: (id: string) => void;
  // crédits
  buyCredits: (amount: number) => void;
  // produits — collection
  addProduct: () => string;
  deleteProducts: (ids: string[]) => void;
  setStatus: (ids: string[], status: ProductStatus) => void;
  // produit — édition
  patchProduct: (id: string, patch: Partial<Product>) => void;
  saveProduct: (id: string) => void;
  saveAndPublish: (id: string) => void;
  undoProduct: (id: string) => void;
  generateText: (id: string) => boolean;
  generateImages: (id: string) => boolean;
  addTag: (id: string, tag: string) => void;
  removeTag: (id: string, tag: string) => void;
  // toasts
  toast: (message: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
};

const StoreContext = createContext<Store | null>(null);

const clone = <T,>(v: T): T =>
  typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v));

const GENERATED_DESC = `${DESC}

DESCRIPTION
Conçu pour un confort optimal et une allure moderne, ce produit combine des matières
respirantes et une coupe soignée. Idéal au quotidien comme pour le sport, il sèche
rapidement et conserve sa forme lavage après lavage. Un essentiel polyvalent de votre
garde-robe, décliné pour toutes les occasions.`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => ({
    boutiques: seedBoutiques,
    currentBoutiqueId,
    products: seedProducts.map(clone),
    credits: seedCredits.balance,
    generations: [
      {
        id: 'g0',
        productId: seedProducts[1].id,
        productTitle: seedProducts[1].title,
        boutiqueId: seedProducts[1].boutiqueId,
        kind: 'text',
        cost: COST.text,
        status: 'done',
      },
    ],
  }));

  // Miroir synchrone du solde pour des dépenses atomiques (boucles de génération).
  const creditsRef = useRef(seedCredits.balance);
  const genSeq = useRef(1);

  const pushGeneration = useCallback((productId: string, kind: Generation['kind'], cost: number) => {
    setState((s) => {
      const p = s.products.find((x) => x.id === productId);
      const gen: Generation = {
        id: `g${genSeq.current++}`,
        productId,
        productTitle: p?.title ?? '—',
        boutiqueId: p?.boutiqueId ?? s.currentBoutiqueId,
        kind,
        cost,
        status: 'done',
      };
      return { ...s, generations: [gen, ...s.generations] };
    });
  }, []);

  // Snapshots « enregistrés » par produit, pour l'action Annuler.
  const baselines = useRef<Record<string, Product>>(
    Object.fromEntries(seedProducts.map((p) => [p.id, clone(p)])),
  );

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(1);
  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const toast = useCallback(
    (message: string, tone: Toast['tone'] = 'info') => {
      const id = toastId.current++;
      setToasts((prev) => [...prev, { id, message, tone }]);
      setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast],
  );

  const updateOne = useCallback((id: string, fn: (p: Product) => Product) => {
    setState((s) => ({
      ...s,
      products: s.products.map((p) => (p.id === id ? fn(p) : p)),
    }));
  }, []);

  const selectBoutique = useCallback(
    (id: string) => setState((s) => ({ ...s, currentBoutiqueId: id })),
    [],
  );

  const buyCredits = useCallback(
    (amount: number) => {
      creditsRef.current += amount;
      setState((s) => ({ ...s, credits: s.credits + amount }));
      toast(`+${amount} crédits ajoutés`, 'success');
    },
    [toast],
  );

  const productSeq = useRef(100);
  const addProduct = useCallback((): string => {
    const id = `p${productSeq.current++}`;
    setState((s) => {
      const fresh: Product = {
        id,
        boutiqueId: s.currentBoutiqueId,
        title: 'Nouveau produit',
        slug: '/nouveau-produit',
        status: 'draft',
        sku: '—',
        vendor: s.boutiques.find((b) => b.id === s.currentBoutiqueId)?.name ?? '',
        modified: false,
        hue: Math.floor((productSeq.current * 47) % 360),
        description: '',
        wordCount: 0,
        imagesCount: 0,
        sourcesCount: 0,
        collections: [],
        tags: [],
        metafieldsCount: 0,
      };
      baselines.current[id] = clone(fresh);
      return { ...s, products: [fresh, ...s.products] };
    });
    toast('Produit créé (brouillon)', 'success');
    return id;
  }, [toast]);

  const deleteProducts = useCallback(
    (ids: string[]) => {
      setState((s) => ({ ...s, products: s.products.filter((p) => !ids.includes(p.id)) }));
      toast(`${ids.length} produit(s) supprimé(s)`, 'success');
    },
    [toast],
  );

  const setStatus = useCallback(
    (ids: string[], status: ProductStatus) => {
      setState((s) => ({
        ...s,
        products: s.products.map((p) => {
          if (!ids.includes(p.id)) return p;
          const next = { ...p, status, modified: false };
          baselines.current[p.id] = clone(next);
          return next;
        }),
      }));
    },
    [],
  );

  const patchProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      updateOne(id, (p) => {
        const next = { ...p, ...patch };
        if (patch.description != null) next.wordCount = countWords(patch.description);
        next.modified = true;
        return next;
      });
    },
    [updateOne],
  );

  const saveProduct = useCallback(
    (id: string) => {
      updateOne(id, (p) => {
        baselines.current[id] = clone({ ...p, modified: false });
        return { ...p, modified: false };
      });
      toast('Modifications enregistrées', 'success');
    },
    [updateOne, toast],
  );

  const saveAndPublish = useCallback(
    (id: string) => {
      updateOne(id, (p) => {
        const next = { ...p, status: 'active' as ProductStatus, modified: false };
        baselines.current[id] = clone(next);
        return next;
      });
      toast('Enregistré et publié', 'success');
    },
    [updateOne, toast],
  );

  const undoProduct = useCallback(
    (id: string) => {
      const base = baselines.current[id];
      if (!base) return;
      updateOne(id, () => clone(base));
      toast('Modifications annulées', 'info');
    },
    [updateOne, toast],
  );

  const spendCredits = useCallback(
    (cost: number): boolean => {
      if (creditsRef.current < cost) {
        toast('Crédits insuffisants', 'error');
        return false;
      }
      creditsRef.current -= cost;
      setState((s) => ({ ...s, credits: s.credits - cost }));
      return true;
    },
    [toast],
  );

  const generateText = useCallback(
    (id: string): boolean => {
      if (!spendCredits(COST.text)) return false;
      updateOne(id, (p) => ({
        ...p,
        description: GENERATED_DESC,
        wordCount: countWords(GENERATED_DESC),
        modified: true,
      }));
      pushGeneration(id, 'text', COST.text);
      toast(`Description générée (-${COST.text} crédits)`, 'success');
      return true;
    },
    [spendCredits, updateOne, toast, pushGeneration],
  );

  const generateImages = useCallback(
    (id: string): boolean => {
      if (!spendCredits(COST.image)) return false;
      updateOne(id, (p) => ({
        ...p,
        imagesCount: p.imagesCount + 1,
        sourcesCount: Math.max(p.sourcesCount, p.imagesCount + 1),
        modified: true,
      }));
      pushGeneration(id, 'image', COST.image);
      toast(`Image générée (-${COST.image} crédits)`, 'success');
      return true;
    },
    [spendCredits, updateOne, toast, pushGeneration],
  );

  const addTag = useCallback(
    (id: string, tag: string) => {
      const clean = tag.trim();
      if (!clean) return;
      updateOne(id, (p) =>
        p.tags.includes(clean) ? p : { ...p, tags: [...p.tags, clean], modified: true },
      );
    },
    [updateOne],
  );

  const removeTag = useCallback(
    (id: string, tag: string) => {
      updateOne(id, (p) => ({ ...p, tags: p.tags.filter((t) => t !== tag), modified: true }));
    },
    [updateOne],
  );

  const currentBoutique =
    state.boutiques.find((b) => b.id === state.currentBoutiqueId) ?? state.boutiques[0];

  const value = useMemo<Store>(
    () => ({
      ...state,
      currentBoutique,
      toasts,
      selectBoutique,
      buyCredits,
      addProduct,
      deleteProducts,
      setStatus,
      patchProduct,
      saveProduct,
      saveAndPublish,
      undoProduct,
      generateText,
      generateImages,
      addTag,
      removeTag,
      toast,
      dismissToast,
    }),
    [state, currentBoutique, toasts, selectBoutique, buyCredits, addProduct, deleteProducts, setStatus, patchProduct, saveProduct, saveAndPublish, undoProduct, generateText, generateImages, addTag, removeTag, toast, dismissToast],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore doit être utilisé dans <StoreProvider>');
  return ctx;
}

/** Sélecteur pratique : produits de la boutique courante. */
export function useCurrentProducts(): Product[] {
  const { products, currentBoutiqueId } = useStore();
  return products.filter((p) => p.boutiqueId === currentBoutiqueId);
}
