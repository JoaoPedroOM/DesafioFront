const routesWithTabBar = ['/', '/perfil', '/carteiras', '/pedidos']

export function hasTabBar(pathname: string) {
  return routesWithTabBar.some((route) =>
    route === '/' ? pathname === '/' : pathname.startsWith(route),
  )
}
