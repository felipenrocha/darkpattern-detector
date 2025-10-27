import { DarkPatternDetector } from "./DarkPatternDetector";

export class LowStockDetector extends DarkPatternDetector {
    public run(checked: boolean): void {
               
        if (checked) {
            this.detect()
        } else {
            this.undetect()
        }
    }
    private createdDivsLowStock: HTMLElement[] = [];

    // Palavras-chave comuns em mensagens de baixa disponibilidade
    private lowStockKeywords = ["restantes", "no estoque", "à venda", "em estoque" ,"itens restantes", "disponíveis", "disponibilidade limitada", "estoque limitado", "quase esgotado", "últimas unidades", "últimos itens", "poucos itens", "poucas unidades", "só restam", "só resta", "somente", "apenas"];
    private preNumberKeywords = [
        "resta", "restam", "apenas", "somente", "últimas", "faltam", "resta só", "restam só" 
    ];

    // Hover message
    protected get hoverMessageContent(): string {
        return "<br>Possível Dark Pattern: Mensagens falsas de estoque baixo.<br>" +
            "Algumas lojas exibem alertas de estoque limitado para pressionar o usuário a comprar rapidamente.<br><br>";
    }

    protected get idMessage(): string {
        return "hoverMessage-darkPattern-stock";
    }

    protected get classMessage(): string {
        return "stock-message-dark-pattern";
    }

    constructor() {
        super()
    }

    // Verifica se o texto do elemento indica baixo estoque
    protected matches(element: HTMLElement): boolean {
        if (!element.textContent) return false;
        const text = element.textContent.toLowerCase();

        // Checa padrões: número próximo a palavras-chave
        const preNumberRegex = new RegExp(`\\b(${this.preNumberKeywords.join("|")})\\s*\\b(\\d+)\\b`, "i");
        const postNumberRegex = new RegExp(`\\b(\\d+)\\b\\s*(${this.lowStockKeywords.join("|")})`, "i");

        return preNumberRegex.test(text) || postNumberRegex.test(text);
    }

    // Método principal chamado pelo checkbox
    public detect(): void {
        console.log("🧩 detectLowStock rodando");

        // Seleciona todos os elementos da página
        const elements = document.querySelectorAll("*");

        elements.forEach((el) => {
            const element = el as HTMLElement;
            // Ignora tags irrelevantes
            if (["BODY", "HTML", "HEAD", "SCRIPT"].includes(element.tagName)) return;

            if (this.matches(element) && element.children.length === 0) {
                this.addStyleElement(
                    element,
                    this.hoverMessageContent,
                    this.idMessage,
                    this.classMessage
                );
                this.createdDivsLowStock.push(element);
            }
        });

        if (this.createdDivsLowStock.length > 0) {
            console.log(`🧩 Encontrados ${this.createdDivsLowStock.length} possíveis elementos de estoque baixo`);
            // Adiciona borda vermelha a cada elemento
            this.createdDivsLowStock.forEach((el) => {
                el.style.border = "2px solid red";
                el.style.padding = "2px"; // opcional, só pra não "grudar" no conteúdo
            });

        }
    }

    // Método para desfazer a detecção (remover bordas e hover messages)
    public undetect(): void {
        if (this.createdDivsLowStock.length === 0) return;

        this.createdDivsLowStock.forEach((el) => {
            // Remove a borda e padding
            el.style.border = "0px solid red";
            el.style.padding = "0px"; // opcional, só pra não "grudar" no conteúdo

            // Remove o hover message, se houver
            const hoverEl = document.getElementById(this.idMessage);
            if (hoverEl && hoverEl.parentElement === el) {
                el.removeChild(hoverEl);
            }
        });

        // Limpa o array para permitir nova detecção
        this.createdDivsLowStock = [];
        console.log("🧩 Modo undetect: todos os elementos foram limpos");
    }


}
