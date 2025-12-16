import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'


import { Fragment } from "react/jsx-runtime"
import { RouterProvider, createRouter } from '@tanstack/react-router'

// Import the generated route tree
import { routeTree } from './routeTree.gen'
import { ThemeProvider } from "./components/theme-provider"

import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ForesightManager } from "js.foresight"

// Create a new router instance
const router = createRouter({ routeTree })

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}


export const queryClient = new QueryClient()

ForesightManager.initialize({
  enableMousePrediction: true,
  positionHistorySize: 8,
  trajectoryPredictionTime: 80,
  defaultHitSlop: 10,
  enableTabPrediction: true,
  tabOffset: 3,
  enableScrollPrediction: true,
  scrollMargin: 150,
})

function App() {
  return (
    <Fragment>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </ThemeProvider>
    </Fragment>
  )
}

export default App