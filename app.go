package main

import "context"

// App es el punto de entrada nativo de Wails. La app todavía no necesita
// métodos Go: toda la lógica vive en el frontend; se mantiene el enlace para
// que Wails tenga un servicio vinculado como en su plantilla oficial.
type App struct {
	ctx context.Context
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}
