// src/services/GeminiService.ts

// --- Tipos para a API do Gemini ---

interface GeminiPart {
  text: string;
}

interface GeminiContent {
  role?: 'user' | 'model';
  parts: GeminiPart[];
}

interface GeminiRequest {
  contents: GeminiContent[];
  // Você pode adicionar generationConfig, safetySettings, etc., aqui se precisar
}

// Defina um tipo mais seguro para a resposta que esperamos
interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
  // Adicione a propriedade 'error' para um tratamento de erro mais robusto
  error?: {
    code: number;
    message: string;
  };
}

// --- A Classe de Serviço ---

/**
 * Encapsula a lógica de chamada da API Google Gemini (Generative AI).
 * Fornece métodos específicos para tarefas de detecção de Dark Patterns.
 */
export class GeminiService {
  private readonly apiKey: string;
  private readonly apiUrl: string;

  constructor(apiKey: string, apiUrl: string) {
    if (!apiKey || !apiUrl) {
      console.error("GeminiService: API_KEY ou API_URL não fornecidas.");
      throw new Error("API_KEY e API_URL são obrigatórias.");
    }
    this.apiKey = apiKey;
    this.apiUrl = apiUrl; // Ex: "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent"
  }

  /**
   * Método central privado para executar qualquer chamada à API.
   * Lida com a construção da requisição, envio e tratamento de erro básico.
   */
  private async callApi(requestBody: GeminiRequest): Promise<string> {
    try {
      const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data: GeminiResponse = await response.json();

      // Tratamento de erro da própria API (ex: chave inválida, problema de quota)
      if (data.error) {
        console.error("Gemini API Error:", data.error.message);
        throw new Error(`Gemini API Error: ${data.error.message}`);
      }

      // Extrai o texto da resposta
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (typeof text === 'undefined') {
        console.error("Resposta inesperada da API:", data);
        throw new Error("Formato de resposta inesperado da API Gemini.");
      }

      return text.trim();

    } catch (error) {
      console.error("Falha na requisição para a API Gemini:", error);
      throw error; // Re-lança o erro para ser tratado pelo método que chamou
    }
  }

  // --- Métodos Públicos Específicos ---

  /**
   * Analisa a página atual para determinar se é uma página de e-commerce.
   */
  public async isShoppingPage(): Promise<boolean> {
    const currentDomain = window.location.hostname;
    // Se não há domínio (ex: páginas locais file://), assuma que é para testes.
    if (!currentDomain) {
      return true;
    }

    const prompt = this.buildShoppingPagePrompt(currentDomain);
    const requestBody: GeminiRequest = {
      contents: [{ parts: [{ text: prompt }] }],
    };

    try {
      const textResponse = await this.callApi(requestBody);
      console.log("GeminiService.isShoppingPage (Resposta):", textResponse);

      // Limpa a resposta para garantir que seja apenas 'true' ou 'false'
      const cleanResponse = textResponse.toLowerCase().replace(/['"`.]/g, '');

      if (cleanResponse === 'true') {
        return true;
      }
      if (cleanResponse === 'false') {
        return false;
      }
      
      // Failsafe: se a IA responder algo inesperado
      console.warn("isShoppingPage: Resposta não booleana da LLM.", textResponse);
      return false; // Assume 'false' em caso de resposta inválida

    } catch (error) {
      console.error("Erro ao verificar isShoppingPage:", error);
      return false; // Failsafe em caso de erro de rede/api
    }
  }

  /**
   * Analisa uma lista de trechos HTML e retorna o índice daquele que
   * mais provavelmente é um banner de cookie.
   * @param htmlSnippets Array de strings HTML dos elementos candidatos.
   * @returns O índice (baseado em 0) do elemento, ou -1 se nenhum for encontrado.
   */
  public async findCookieBannerIndex(htmlSnippets: string[]): Promise<number> {
    if (htmlSnippets.length === 0) {
      return -1;
    }

    const prompt = this.buildCookieBannerPrompt(htmlSnippets);
    const requestBody: GeminiRequest = {
      contents: [{ parts: [{ text: prompt }] }],
    };

    try {
      const textResponse = await this.callApi(requestBody);
      console.log("GeminiService.findCookieBannerIndex (Resposta):", textResponse);
      
      const index = parseInt(textResponse, 10);

      if (isNaN(index) || index < -1 || index >= htmlSnippets.length) {
        console.warn("findCookieBannerIndex: Resposta de índice inválida da LLM.", textResponse);
        return -1; // Failsafe
      }

      return index;

    } catch (error) {
      console.error("Erro ao verificar findCookieBannerIndex:", error);
      return -1; // Failsafe
    }
  }

  /**
   * Método genérico para análise de texto.
   * Permite configurar o "agente" (instrução de sistema) e usar
   * prompts que incentivam "chain of thought".
   *
   * @param userPrompt A pergunta ou comando principal do usuário.
   * @param systemInstruction (Opcional) O "persona" ou contexto para a IA.
   * @returns A resposta em texto da IA.
   */
  public async getAnalysis(userPrompt: string, systemInstruction?: string): Promise<string> {
    const contents: GeminiContent[] = [];

    if (systemInstruction) {
      // Configura o "agente" ou "persona"
      contents.push({
        role: 'user',
        parts: [{ text: `Instrução de Contexto: ${systemInstruction}` }]
      });
      contents.push({
        role: 'model',
        parts: [{ text: 'Entendido. Estou pronto para analisar.' }]
      });
    }

    // Adiciona o prompt principal
    contents.push({ role: 'user', parts: [{ text: userPrompt }] });

    const requestBody: GeminiRequest = { contents };

    // Este método já lida com try/catch e parsing
    return this.callApi(requestBody);
  }


  // --- Métodos Privados de Construção de Prompt ---

  private buildShoppingPagePrompt(currentDomain: string): string {
    // (Lógica da sua função montarPromptPaginaCompra)
    return `
    Você é uma IA especializada em identificar se uma página web é uma página de e-commerce (página de compra) que possa conter Dark Patterns.
    Analise o domínio:
    * Domínio: ${currentDomain}

    Responda APENAS com 'true' ou 'false'.
    Responda 'true' se o domínio parecer ser de uma loja online, e-commerce, ou página de produto.
    Responda 'false' se for um blog, site de notícias, rede social, ou outro tipo de site não-transacional.
    `;
  }

  private buildCookieBannerPrompt(htmlSnippets: string[]): string {
    // (Lógica da sua função montarPromptGetCookieElement)
    
    // Constrói a lista de elementos formatada para o prompt
    const elementsText = htmlSnippets.map((snippet, index) => {
      // Limpa o HTML para análise
      const cleanSnippet = snippet.replace(/(\r\n|\n|\r)/gm, " ").replace(/\s+/g, ' ');
      return `Elemento [${index}]:\n\`\`\`html\n${cleanSnippet}\n\`\`\`\n`;
    }).join('\n');

    return `
    Identifique qual dos seguintes elementos HTML representa com maior probabilidade uma caixa de diálogo ou banner de cookies.
    Analise o texto, botões (aceitar, recusar, gerenciar) e estrutura.
    
    Array de Elementos HTML para analisar:
    ${elementsText}

    Responda com um ÚNICO NÚMERO, representando o índice do elemento escolhido (de 0 a ${htmlSnippets.length - 1}).
    Se NENHUM dos elementos parecer ser um banner de cookies, responda APENAS com -1.
    Não adicione nenhuma outra palavra ou explicação. Apenas o número.
    `;
  }
}