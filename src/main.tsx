import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
import Provider from "./provider/provider.tsx"

createRoot(document.getElementById("root")!).render(
  <Provider>
    <App />
  </Provider>
)
