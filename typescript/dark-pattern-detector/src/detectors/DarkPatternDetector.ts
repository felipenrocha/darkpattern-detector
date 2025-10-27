// src/detectors/DarkPatternDetector.ts

export abstract class DarkPatternDetector {
    protected shopPageBool: boolean = true; 
    protected createdDivs: HTMLElement[] = [];

    constructor() {}

    /** 
     * Método principal, executado quando o checkbox é marcado/desmarcado.
     * Cada detector define sua lógica de detecção dentro de detect() e undetect().
     */
    public abstract detect(): void;
    public abstract undetect(): void;
    public abstract run(checked: boolean): void;

    /**
     * Adiciona uma borda e uma mensagem hover sobre o elemento detectado.
     */
    protected addStyleElement(el: HTMLElement, content: string, id: string, className: string): void {
        // Evita duplicar estilos
        if (el.classList.contains(className)) return;

        // Aplica o estilo visual (ex: borda vermelha)
        el.classList.add(className);
        el.style.position = "relative";
        el.style.border = "2px solid red";
        el.style.borderRadius = "4px";
        el.style.padding = "2px";

        // Cria o elemento de hover
        const hoverMessage = document.createElement("div");
        hoverMessage.id = id;
        hoverMessage.innerHTML = content;
        hoverMessage.style.position = "absolute";
        hoverMessage.style.background = "rgba(0, 0, 0, 0.8)";
        hoverMessage.style.color = "white";
        hoverMessage.style.padding = "8px";
        hoverMessage.style.borderRadius = "6px";
        hoverMessage.style.fontSize = "12px";
        hoverMessage.style.bottom = "100%";
        hoverMessage.style.left = "0";
        hoverMessage.style.zIndex = "9999";
        hoverMessage.style.display = "none";
        hoverMessage.style.width = "240px";

        // Exibir hover ao passar o mouse
        el.addEventListener("mouseenter", () => {
            hoverMessage.style.display = "block";
        });
        el.addEventListener("mouseleave", () => {
            hoverMessage.style.display = "none";
        });

        // Anexa a mensagem
        el.appendChild(hoverMessage);
    }

    /**
     * Remove bordas, estilos e mensagens hover do elemento.
     */
    protected removeStyleElement(el: HTMLElement, className: string, id: string): void {
        el.classList.remove(className);
        el.style.border = "";
        el.style.padding = "";
        el.style.borderRadius = "";

        const hoverMessage = el.querySelector(`#${id}`);
        if (hoverMessage) {
            hoverMessage.remove();
        }
    }

    /**
     * Função comum para rolar até o primeiro elemento detectado.
     */
    public scrollToFirstDetected(): void {
        if (this.createdDivs.length > 0) {
            const el = this.createdDivs[0];
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.animate(
                [{ boxShadow: "0 0 10px 2px red" }, { boxShadow: "none" }],
                { duration: 1500 }
            );
        } else {
            alert("Nenhum possível Dark Pattern encontrado nesta categoria.");
        }
    }

    /**
     * Limpa todos os estilos aplicados.
     */
    public clearAllStyles(className: string, id: string): void {
        this.createdDivs.forEach((el) => {
            this.removeStyleElement(el, className, id);
        });
        this.createdDivs = [];
    }
}
