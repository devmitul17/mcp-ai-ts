import { HeadContent, Outlet, createRootRoute } from '@tanstack/react-router'
import { Fragment } from 'react/jsx-runtime'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

export const Route = createRootRoute({
    component: RootComponent,
})

function RootComponent() {
    return (
        <Fragment>
            <HeadContent />
            <Outlet />
            <TanStackRouterDevtools />
        </Fragment>
    )
}
