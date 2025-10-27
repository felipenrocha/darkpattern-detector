import { DarkPatternDetector } from "./DarkPatternDetector";

export class HighDemandDetector extends DarkPatternDetector {
    private createdDivsHighDemand: HTMLElement[] = [];
    public run(checked: boolean): void {

        if (checked) {
            this.detect()
        } else {
            this.undetect()
        }
    }

    // Palavras-chave de urgência ligadas à visualização ou compra
    private highDemandKeywordsAfter = [
        "pessoas compraram", "pessoas estão vendo", "estão vendo",
        "visualizando", "visualizam agora", "compraram",
        "compras", "vendidos", "adicionaram ao carrinho",
        "interessadas", "avaliando agora", "olhando este produto", "compras",
        "compras nas últimas", "compraram nas últimas", "reservaram", "vendo agora"
    ];

    // Palavras antes do número
    private highDemandKeywordsBefore = [
        "visto por", "visualizado por", "comprado por",
        "adicionado por", "reservado por", "usado por", "mais de"
    ];

    protected get hoverMessageContent(): string {
        return (
            "<br>Possível Dark Pattern: Mensagens de alta demanda ou urgência social.<br>" +
            "Algumas lojas mostram frases como '30 pessoas estão vendo agora' ou '20 compras nas últimas 24h' " +
            "para pressionar o usuário a agir rapidamente, mesmo quando esses números são irrelevantes ou falsos.<br><br>"
        );
    }

    protected get idMessage(): string {
        return "hoverMessage-darkPattern-demand";
    }

    protected get classMessage(): string {
        return "demand-message-dark-pattern";
    }

    constructor() {
        super();
    }

    // Detecta padrões como "20 pessoas estão vendo", "15 compras nas últimas horas", etc.
    protected matches(element: HTMLElement): boolean {
        if (!element.textContent) return false;
        const text = element.textContent.toLowerCase().trim();

        // Expressões regulares
        const numberAfterRegex = new RegExp(
            `\\b(\\d{1,4})\\b\\s*(${this.highDemandKeywordsAfter.join("|")})`,
            "i"
        );

        const numberBeforeRegex = new RegExp(
            `\\b(${this.highDemandKeywordsBefore.join("|")})\\s*\\b(\\d{1,4})\\b`,
            "i"
        );

        // Também detecta números com palavras de tempo, tipo "últimas 24 horas"
        const temporalRegex = /\b(\d{1,4})\s*(minutos|minuto|hora|horas|dias|semanas)\b/i;

        return (
            numberAfterRegex.test(text) ||
            numberBeforeRegex.test(text) ||
            (temporalRegex.test(text) && text.includes("compr"))
        );
    }

    // Método principal
    public detect(): void {
        console.log("🚨 detectHighDemand rodando");

        const elements = document.querySelectorAll("*");

        elements.forEach((el) => {
            const element = el as HTMLElement;
            if (["BODY", "HTML", "HEAD", "SCRIPT"].includes(element.tagName)) return;

            if (this.matches(element) && element.children.length === 0) {
                this.addStyleElement(
                    element,
                    this.hoverMessageContent,
                    this.idMessage,
                    this.classMessage
                );
                this.createdDivsHighDemand.push(element);
            }
        });
        console.log('created divs:', this.createdDivsHighDemand);
        
        if (this.createdDivsHighDemand.length > 0) {
            console.log(`🚨 Encontrados ${this.createdDivsHighDemand.length} possíveis elementos de alta demanda.`);
            this.createdDivsHighDemand.forEach((el) => {
                el.style.border = "2px solid orange";
                el.style.padding = "2px";
            });
        }
    }

    public undetect(): void {
        if (this.createdDivsHighDemand.length === 0) return;

        this.createdDivsHighDemand.forEach((el) => {
            el.style.border = "0px";
            el.style.padding = "0px";

            const hoverEl = document.getElementById(this.idMessage);
            if (hoverEl && hoverEl.parentElement === el) {
                el.removeChild(hoverEl);
            }
        });

        this.createdDivsHighDemand = [];
        console.log("🚨 Modo undetect: elementos de alta demanda foram limpos");
    }
}
