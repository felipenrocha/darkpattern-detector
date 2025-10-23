// darkPatternDetector.ts
export abstract class DarkPatternDetector {
    protected shopPageBool: boolean = true; // exemplo de variável comum


    constructor() { }

    // Método público que será chamado quando checkbox é marcado
    public abstract detect(): void;


    // Método público que será chamado quando checkbox é desmarcado
    public abstract undetect(): void;


    // Método principal
    public abstract run(checked: boolean): void;


    // Métodos auxiliares comuns, ex:
    protected addStyleElement(el: HTMLElement, content: string, id: string, className: string) {
        // lógica de adicionar borda / hover
    }

    protected removeStyleElement(el: HTMLElement, className: string, id: string) {
        // lógica de remover
    }
}