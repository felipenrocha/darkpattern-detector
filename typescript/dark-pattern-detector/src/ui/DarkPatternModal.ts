// DarkPatternModal.ts
export class DarkPatternModal {
    private modal: HTMLElement | null;
    private titleEl: HTMLElement | null;
    private textEl: HTMLElement | null;
    private imageEl: HTMLImageElement | null;
    private sourceEl: HTMLElement | null;
    private closeBtn: HTMLElement | null;

    constructor(modalId = "darkpattern-modal") {
        let modal = document.getElementById(modalId);
        let titleEl = document.getElementById("darkpattern-title");
        let textEl = document.getElementById("darkpattern-text");
        let imageEl = document.getElementById("darkpattern-image") as HTMLImageElement;
        let sourceEl = document.getElementById("darkpattern-source");
        let closeBtn = document.getElementById("darkpattern-close");


        if (!modal || !closeBtn) {
            console.log('modal:', modal);
            console.log('closeBtn', closeBtn);
            
            
            throw new Error('Required modal elements not found');
        }

        this.modal = modal;
        this.titleEl = titleEl;
        this.textEl = textEl;
        this.imageEl = imageEl;
        this.sourceEl = sourceEl;
        this.closeBtn = closeBtn;

        // Fecha o modal ao clicar no X ou fora do conteúdo
        this.closeBtn.onclick = () => this.hide();
        this.modal.onclick = (event) => {
            if (event.target === this.modal) this.hide();
        };
    }

    public show({
        name,
        description,
        image,
        sourceLink,
        sourceTitle
    }: {
        name: string;
        description: string;
        image: string;
        sourceLink: string;
        sourceTitle: string;
    }) {
        if (this.titleEl && this.textEl && this.imageEl && this.sourceEl && this.modal) {
            this.titleEl.innerHTML = name;
            this.textEl.innerHTML = description;
            this.imageEl.src = image;
            this.imageEl.alt = `Exemplo de ${name}`;
            this.sourceEl.innerHTML = `
                Fonte: 
                <a href="https://translate.google.com/translate?hl=pt&sl=en&u=${sourceLink}" 
                   target="_blank" rel="noopener noreferrer">
                   ${sourceTitle}
                </a>
            `;
            this.modal.style.display = "flex";
        }
    }

    public hide() {
        if (this.modal) {
            this.modal.style.display = "none";
        }
    }
}
