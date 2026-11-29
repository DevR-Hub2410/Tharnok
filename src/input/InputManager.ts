export class InputManager {
    private keys: Set<string> = new Set()
    private buttons: Set<number> = new Set()

    public mouseX: number = 0
    public mouseY: number = 0

    private touchX: number = 0
    private touchY: number = 0
    private touchDeltaX: number = 0
    private touchDeltaY: number = 0

    private isTouching: boolean = false

    private touchId: number | null = null
    private touchOrigin = {x: 0, y: 0}

    private joystick: HTMLElement
    private joystickThumb: HTMLElement

    private readonly joystickRadius = 55

    constructor(private canvas: HTMLCanvasElement, joystick: HTMLElement, joystickThumb: HTMLElement) {
        this.joystick = joystick
        this.joystickThumb = joystickThumb

        window.addEventListener('keydown', this.onKeyDown)
        window.addEventListener('keyup', this.onKeyUp)
        window.addEventListener('blur', this.onBlur)

        canvas.addEventListener('mousedown', this.onMouseDown)
        window.addEventListener('mouseup', this.onMouseUp)
        document.addEventListener('mousemove', this.onMouseMove)

        this.joystick.addEventListener('pointerdown', this.onTouchStart)
        window.addEventListener('pointermove', this.onTouchMove)
        window.addEventListener('pointerup', this.onTouchEnd)
        window.addEventListener('pointercancel', this.onTouchEnd)

        canvas.addEventListener('touchstart', (e) => {
            if(e.target instanceof HTMLElement && e.target.closest('#joystick')) return

            const touch = e.touches[0]!
            this.touchX = touch.clientX
            this.touchY = touch.clientY
            this.isTouching = true
        })

        canvas.addEventListener('touchmove', (e) => {
            if(!this.isTouching) return

            const touch = e.touches[0]!
            this.touchDeltaX += touch.clientX - this.touchX
            this.touchDeltaY += touch.clientY - this.touchY
            this.touchX = touch.clientX
            this.touchY = touch.clientY
        })

        canvas.addEventListener('touchend', () => {
            this.isTouching = false
        })
    }

    private onKeyDown = (event: KeyboardEvent): void => {
        this.keys.add(event.code)
    }

    private onKeyUp = (event: KeyboardEvent): void =>  {
        this.keys.delete(event.code)
    }

    private onMouseDown = (event: MouseEvent): void => {
        this.buttons.add(event.button)
    }

    private onMouseUp = (event: MouseEvent): void => {
        this.buttons.delete(event.button)
    }

    private onMouseMove = (event: MouseEvent): void => {
        this.mouseX += event.movementX
        this.mouseY += event.movementY
    }

    private onBlur = (): void =>  {
        this.keys.clear()
        this.buttons.clear()
    }

    public isKeyDown(key: string): boolean {
        return this.keys.has(key)
    }

    public isButtonDown(button: number): boolean {
        return this.buttons.has(button)
    }

    public getMouseDelta(): {x: number, y: number} {
        const delta = {
            x: this.mouseX,
            y: this.mouseY
        }

        this.mouseX = 0
        this.mouseY = 0

        return delta
    }

    private onTouchStart = (event: PointerEvent): void => {
        if(this.touchId !== null) return
        event.preventDefault()

        this.touchId = event.pointerId

        this.joystick.setPointerCapture(event.pointerId)

        const rect = this.joystick.getBoundingClientRect()

        this.touchOrigin = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        }

        this.updateTouch(event)
    }

    private onTouchMove = (event: PointerEvent): void => {
        if(event.pointerId !== this.touchId) return

        this.updateTouch(event)
    }

    private updateTouch(event: PointerEvent): void {
        let dx = event.clientX - this.touchOrigin.x
        let dy = event.clientY - this.touchOrigin.y

        const distance = Math.sqrt(dx * dx + dy * dy)

        if(distance > this.joystickRadius) {
            const scale = this.joystickRadius / distance
            dx *= scale
            dy *= scale
        }

        this.touchX = dx / this.joystickRadius
        this.touchY = dy / this.joystickRadius

        this.joystickThumb.style.left = `${50 + (dx / this.joystickRadius) * 50}%`
        this.joystickThumb.style.top = `${50 + (dy / this.joystickRadius) * 50}%`
    }

    private onTouchEnd = (event: PointerEvent): void => {
        if(event.pointerId !== this.touchId) return

        this.touchId = null
        this.touchX = 0
        this.touchY = 0

        this.joystickThumb.style.left = '50%'
        this.joystickThumb.style.top = '50%'
    }

    public getTouchMovement(): {x: number, y: number} {
        return {
            x: this.touchX,
            y: this.touchY
        }
    }

    public getTouchDelta(): {x: number, y: number} {
        const delta = {
            x: this.touchDeltaX,
            y: this.touchDeltaY,
        }

        this.touchDeltaX = 0
        this.touchDeltaY = 0

        return delta
    }

    public destroy(): void {
        window.removeEventListener('keydown', this.onKeyDown)
        window.removeEventListener('keyup', this.onKeyUp)
        window.removeEventListener('blur', this.onBlur)

        this.canvas.removeEventListener('mousedown', this.onMouseDown)
        window.removeEventListener('mouseup', this.onMouseUp)
        document.removeEventListener('mousemove', this.onMouseMove)

        this.joystick.removeEventListener('pointerdown', this.onTouchStart)
        window.removeEventListener('pointermove', this.onTouchMove)
        window.removeEventListener('pointerup', this.onTouchEnd)
        window.removeEventListener('pointercancel', this.onTouchEnd)

        this.keys.clear()
        this.buttons.clear()
    }
}