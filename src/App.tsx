import React, { createContext, useContext, useReducer } from "react";

// ---------------- Types ----------------
type Product = {
  id: number;
  name: string;
  price: number;
};

type CartItem = Product & { quantity: number };

type CartState = {
  cart: CartItem[];
};

type Action =
  | { type: "ADD_TO_CART"; payload: Product }
  | { type: "REMOVE_FROM_CART"; payload: number };

// ---------------- Context ----------------
const CartContext = createContext<
  { state: CartState; dispatch: React.Dispatch<Action> } | undefined
>(undefined);

const cartReducer = (state: CartState, action: Action): CartState => {
  switch (action.type) {
    case "ADD_TO_CART": {
      const item = state.cart.find((p) => p.id === action.payload.id);
      if (item) {
        return {
          cart: state.cart.map((p) =>
            p.id === action.payload.id ? { ...p, quantity: p.quantity + 1 } : p
          ),
        };
      }
      return { cart: [...state.cart, { ...action.payload, quantity: 1 }] };
    }
    case "REMOVE_FROM_CART":
      return { cart: state.cart.filter((p) => p.id !== action.payload) };
    default:
      return state;
  }
};

const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(cartReducer, { cart: [] });
  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
};

const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};

// ---------------- Components ----------------
const products: Product[] = [
  { id: 1, name: "Laptop", price: 1500 },
  { id: 2, name: "Phone", price: 800 },
  { id: 3, name: "Headphones", price: 200 },
];

const ProductList: React.FC = () => {
  const { dispatch } = useCart();

  return (
    <div>
      <h2 className="text-xl font-bold">Danh sách sản phẩm</h2>
      <ul>
        {products.map((p) => (
          <li key={p.id} className="flex justify-between border-b py-2">
            <span>
              {p.name} - ${p.price}
            </span>
            <button
              onClick={() => dispatch({ type: "ADD_TO_CART", payload: p })}
              className="bg-blue-500 text-white px-2 py-1 rounded"
            >
              Thêm vào giỏ
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Cart: React.FC = () => {
  const { state, dispatch } = useCart();

  return (
    <div>
      <h2 className="text-xl font-bold">Giỏ hàng</h2>
      {state.cart.length === 0 && <p>Chưa có sản phẩm.</p>}
      <ul>
        {state.cart.map((item) => (
          <li key={item.id} className="flex justify-between border-b py-2">
            <span>
              {item.name} x {item.quantity}
            </span>
            <button
              onClick={() =>
                dispatch({ type: "REMOVE_FROM_CART", payload: item.id })
              }
              className="bg-red-500 text-white px-2 py-1 rounded"
            >
              Xóa
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

// ---------------- App ----------------
const App: React.FC = () => {
  return (
    <CartProvider>
      <div className="p-4 grid grid-cols-2 gap-4">
        <ProductList />
        <Cart />
      </div>
    </CartProvider>
  );
};

export default App;
