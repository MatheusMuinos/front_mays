import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useStoreInfo, usePageMeta } from "@hooks/index";

function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  usePageMeta(title, `${title} da loja. Leia como cuidamos dos seus dados e pedidos.`);
  return (
    <section className="max-w-3xl mx-auto px-5 py-12 legal-text">
      <h1 className="section-title">{title}</h1>
      {children}
      <p className="mt-10"><Link to="/contact" className="store-link">Fale com a loja</Link></p>
    </section>
  );
}

function useIdentity() {
  const store = useStoreInfo();
  const company = store.legalName || store.name;
  const registry = store.cnpj ? `, CNPJ ${store.cnpj}` : "";
  const contact = store.email || store.phone || "o formulário de contato do site";
  return { store, company, registry, contact };
}

export function Privacy() {
  const { company, registry, contact } = useIdentity();
  return (
    <LegalPage title="Política de privacidade">
      <h2>Quem cuida dos seus dados</h2>
      <p>{company}{registry} é a responsável pelos dados pessoais tratados neste site, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018). Fale conosco por {contact}.</p>
      <h2>Quais dados coletamos</h2>
      <ul>
        <li><strong>Pedido:</strong> nome, e-mail, telefone, endereço de entrega, CEP e a mensagem do cartão, se você escrever uma.</li>
        <li><strong>Contato:</strong> nome, e-mail, telefone (opcional) e o texto da mensagem.</li>
        <li><strong>Carrinho:</strong> ficam salvos apenas no seu navegador, para você não perdê-lo ao recarregar a página.</li>
      </ul>
      <p>Não usamos cookies de rastreamento nem ferramentas de publicidade.</p>
      <h2>Para que usamos</h2>
      <p>Usamos os dados para confirmar e entregar seu pedido, combinar o pagamento, responder às suas mensagens e cumprir obrigações legais. Não vendemos seus dados.</p>
      <h2>Com quem compartilhamos</h2>
      <p>Apenas com quem é necessário para a operação: o serviço de hospedagem do site, o serviço de envio de e-mails e, quando houver, entregadores e meios de pagamento.</p>
      <h2>Por quanto tempo guardamos</h2>
      <p>Pelo tempo necessário para atender o pedido, prestar suporte e cumprir obrigações fiscais e legais. Depois disso, os dados são excluídos ou anonimizados.</p>
      <h2>Seus direitos</h2>
      <p>Você pode pedir confirmação do tratamento, acesso, correção, anonimização ou eliminação dos dados, portabilidade e informações sobre o compartilhamento, além de revogar consentimentos. Envie o pedido por {contact}.</p>
      <h2>Segurança</h2>
      <p>O acesso ao painel da loja exige senha individual, e a comunicação com o site usa HTTPS. Nenhum sistema é totalmente imune a falhas, e avisaremos as pessoas afetadas e a autoridade competente se houver um incidente relevante.</p>
      <h2>Mudanças nesta política</h2>
      <p>Podemos atualizar este texto. A versão publicada nesta página é sempre a mais recente.</p>
    </LegalPage>
  );
}

export function Terms() {
  const { company, registry, contact } = useIdentity();
  return (
    <LegalPage title="Termos de uso">
      <h2>Sobre a loja</h2>
      <p>Este site é operado por {company}{registry}. Ao enviar um pedido, você concorda com estes termos.</p>
      <h2>Como funciona o pedido</h2>
      <p>O envio é uma <strong>solicitação</strong>. O pedido só se confirma depois que a loja verifica a disponibilidade, o prazo e a entrega e combina o pagamento pelo contato informado. Confira o e-mail e o telefone para que possamos falar com você.</p>
      <h2>Preços, produtos e imagens</h2>
      <p>Os preços estão em reais. Por serem produtos naturais, flores, cores e folhagens podem variar conforme a estação e a disponibilidade, mantendo o estilo e o valor do arranjo escolhido. As fotos são ilustrativas.</p>
      <h2>Entrega</h2>
      <p>A taxa de entrega depende da região e é calculada pelo CEP no pedido. Você é responsável por informar um endereço correto e alguém para receber. Se não houver quem receba, a loja combinará uma nova tentativa, e pode haver custo adicional.</p>
      <h2>Pagamento</h2>
      <p>As formas de pagamento são combinadas com a loja após a confirmação do pedido.</p>
      <h2>Mensagem no cartão</h2>
      <p>O texto que você escreve é impresso como foi enviado. Não aceitamos mensagens ofensivas ou ilegais.</p>
      <h2>Lei aplicável e contato</h2>
      <p>Estes termos seguem as leis do Brasil, incluindo o Código de Defesa do Consumidor. Dúvidas: {contact}.</p>
    </LegalPage>
  );
}

export function Returns() {
  const { contact } = useIdentity();
  return (
    <LegalPage title="Entrega, trocas e cancelamentos">
      <h2>Produtos perecíveis</h2>
      <p>Flores e plantas são produtos perecíveis e muitas vezes montados sob encomenda. Por isso, a avaliação de trocas e devoluções é feita caso a caso, respeitando seus direitos previstos no Código de Defesa do Consumidor.</p>
      <h2>Algo chegou diferente ou com problema?</h2>
      <p>Avise a loja o quanto antes, de preferência no dia do recebimento, enviando fotos do arranjo e o código do pedido por {contact}. Vamos analisar e propor a solução adequada, como reposição ou reembolso.</p>
      <h2>Cancelamento</h2>
      <p>Você pode cancelar enquanto a loja ainda não tiver iniciado a preparação do pedido. Depois disso, o custo dos materiais já usados pode ser cobrado. Fale com a loja para saber a situação do seu pedido.</p>
      <h2>Entregas</h2>
      <p>Os prazos são confirmados pela loja ao combinar o pedido. Datas comemorativas têm grande procura, então peça com antecedência.</p>
      <h2>Acompanhamento</h2>
      <p>Use o código recebido no pedido na página <Link to="/track-order" className="store-link">Acompanhar pedido</Link>.</p>
    </LegalPage>
  );
}
