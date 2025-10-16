# Virtual Art-Vault 🎨
### Sistema Descentralizado de Galeria de Arte com Governança DAO

[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/FlKJt_9v)
[![Work in MakeCode](https://classroom.github.com/assets/work-in-make-code-8824cc13a1a3f34ffcd245c82f0ae96fdae6b7d554b6539aec3a03a70825519c.svg)](https://classroom.github.com/online_ide?assignment_repo_id=19579571&assignment_repo_type=AssignmentRepo)

## Visão Geral

O **Virtual Art-Vault** é uma plataforma blockchain descentralizada que combina uma galeria de arte digital com funcionalidades avançadas de DeFi e governança descentralizada. O sistema permite aos utilizadores visualizar, possuir e governar obras de arte digitais através de NFTs fracionalizáveis e DAOs autónomas.

## Arquitetura do Sistema
![alt text](images/arquitetura.png)

O projeto está estruturado em três componentes principais:

### 1. **Backend Blockchain (`node/`)**
Ambiente de desenvolvimento e deployment dos smart contracts utilizando Hardhat.

#### Smart Contracts Principais:

- **`NFT.sol`**: Contrato ERC-721 que representa as obras de arte digitais
  - Mint de NFTs com metadados ricos (nome, artista, ano, estilo, localização)
  - Sistema de keywords para categorização e pesquisa
  - Funcionalidades de consulta por proprietário e palavra-chave

- **`Fractionalizer.sol`**: Sistema de fracionamento de NFTs
  - Permite dividir um NFT em múltiplos tokens ERC-20 (fNFTs)
  - Possibilita propriedade partilhada de obras de arte valiosas
  - Sistema de resgate quando se possui 100% das frações

- **`FractionalToken.sol`**: Token ERC-20 com funcionalidades de governança
  - Implementa ERC20Votes para participação em DAOs
  - Delegação automática de votos
  - Compatível com OpenZeppelin Governor

- **`DAO.sol`**: Contrato de governança baseado em OpenZeppelin Governor
  - Implementa sistema completo de votação para NFTs fracionalizados
  - Suporte a propostas, votação e execução automática
  - Quórum configurável (20%) e períodos de votação otimizados para testes
  - Integração com tokens ERC20Votes para poder de voto proporcional

- **`Box.sol`**: Contrato de execução controlado por DAO (Timelock-style)
  - Armazena dados e configurações geridos pela DAO
  - Modificador onlyDAO para restringir acesso às funções de gestão
  - Funções para store/retrieve de valores e gestão de notas
  - Sistema de eventos para tracking de alterações

- **`DAORegistry.sol`**: Registo central de todas as DAOs criadas
  - Mapeia tokenIds para seus respectivos contratos de governança
  - Rastreamento de propostas por DAO
  - Sistema de lookup bidirecional

- **`NFTMarketplace.sol`**: Marketplace descentralizado para NFTs completos
  - Sistema de listagem com preços em ETH
  - Transferência automática e pagamento seguro via smart contract
  - Funcionalidades de cancelamento e gestão de listings
  - Interface para consulta de NFTs por proprietário

- **`FNFTMarketplace.sol`**: Marketplace especializado para tokens fracionalizados
  - Compra e venda de quantidades parciais de fNFTs
  - Preços configuráveis por token fracional
  - Suporte a múltiplas transações por listing
  - Sistema de escrow automático para segurança

#### Scripts de Deployment e Gestão:

**Deployment de Contratos:**
- `deploy_all.js`: Deploy sequencial dos contratos principais (NFTCollection + Fractionalizer)
- `deploy_nft.js`: Deploy isolado do contrato NFTCollection para testes específicos
- `deploy_fractionalizer.js`: Deploy do Fractionalizer com referência a NFT já deployado
- `deploy_dao.js`: Deploy de contratos Governor para tokens específicos (fMONA, fSTARRY)
- `deploy_boxes.js`: Deploy de contratos Box associados a DAOs específicas
- `mint_nft.js`: Mint manual de NFTs específicos (Mona Lisa, Starry Night) com metadados
- `fractionalize_nft.js`: Fracionamento de NFTs específicos em tokens ERC-20 (fNFTs)
- `get_last_nft.js`: Consulta e visualização de metadados dos últimos NFTs criados
- `propose.js`: Criação de propostas DAO para alteração de notas nos contratos Box
- `vote_voter1.js`: Submissão de votos em propostas específicas (com IDs hardcoded)
- `execute.js`: Execução de propostas aprovadas após período de votação
- `check-voting.js`: Verificação de poder de voto, delegação e saldos de fNFTs
- `ver_nota.js`: Consulta de notas atuais armazenadas nos contratos Box
- `advanceTime.js`: Simulação de passagem de tempo para testes de períodos de votação
- `total_supply.js`: Verificação de supply total de tokens fracionalizados específicos
- `transfer_mona.js`: Transferência de tokens fNFT entre contas com delegação automática
- `view_proposal.js`: Visualização detalhada de propostas com votos e metadados
- `verificar.js`: Verificação de configuração e autorização entre contratos DAO/Box
- `check_dono.js`: Auditoria de propriedade e delegação de fNFTs por endereço
- `debug_vote.js`: Debug avançado de sistema de votação com análise de snapshots

### 2. **Frontend dApp (`dApp/`)**
Aplicação React que serve como interface de utilizador para o sistema.

#### Componentes Principais:

- **`Home.js`**: Página inicial com introdução ao sistema
- **`Results.js`**: Galeria principal com pesquisa de obras de arte
- **`MyResults.js`**: Dashboard pessoal com NFTs do utilizador
- **`MyFNFTs.js`**: Gestão de tokens fracionalizados (fNFTs)
- **`DAOInterface.js`**: Interface de governança para propostas e votações
- **`Details.js`**: Visualização detalhada de obras individuais
- **`NFTMarketplace.js`**: Interface de marketplace para NFTs completos
- **`FnftMarketplace.js`**: Interface de marketplace para tokens fracionalizados

#### Funcionalidades de Integração Blockchain:
- Conexão com MetaMask via ethers.js
- Interação com smart contracts locais (Hardhat)
- Sistema de autenticação JWT com carteiras
- Interface para mint, fracionamento e governança
- Marketplaces descentralizados integrados para NFTs e fNFTs
- Sistema de approval e transferência automática via smart contracts

### 3. **Utilitários e Dados (`mint.py`, `DAO_Test/`)**

- **`mint.py`**: Script Python para população automática da galeria
  - Integração com Art Institute of Chicago API
  - Mint automático de NFTs com dados reais de obras de arte
  - Processamento de metadados e imagens

- **`DAO_Test/`**: Ambiente de testes para funcionalidades de governança
  - Contratos de teste para Box (timelock)
  - Scripts para simulação de propostas e votações

## Fluxo de Funcionamento

### 1. **Descoberta de Arte**
- Utilizadores navegam pela galeria através da API do Art Institute of Chicago
- Pesquisa por palavras-chave, artista, estilo, etc.
- Visualização de metadados detalhados

### 2. **Aquisição e Propriedade**
- Mint de NFTs representando obras de arte
- Opção de fracionamento para propriedade partilhada
- Gestão de carteira pessoal de NFTs e fNFTs

### 3. **Governança Descentralizada**
- Criação automática de DAOs para NFTs fracionalizados
- Propostas de gestão (ex: alteração de notas, decisões sobre a obra)
- Votação baseada na quantidade de fNFTs possuídos
- Execução automática de decisões aprovadas

### 4. **DeFi e Liquidez**
- Tokens fracionalizados como ERC-20 tradeable
- Possibilidade de resgate integral do NFT original
- Marketplaces descentralizados nativos para NFTs e fNFTs
- Sistema de preços dinâmicos e descoberta de valor via mercado

## Tecnologias Utilizadas

### Blockchain & Smart Contracts
- **Solidity**: Linguagem dos smart contracts
- **Hardhat**: Framework de desenvolvimento
- **OpenZeppelin**: Bibliotecas de segurança (ERC721, ERC20, Governor)
- **Ethereum Local**: Rede de desenvolvimento

### Frontend
- **React.js**: Framework de interface
- **ethers.js**: Biblioteca de interação blockchain
- **React Router**: Navegação SPA
- **CSS Modules**: Estilização componetizada

### Backend & APIs
- **Python**: Scripts de automação
- **Art Institute of Chicago API**: Fonte de dados de arte
- **JWT**: Autenticação de sessões
- **js-cookie**: Gestão de cookies no frontend

## Estrutura de Diretórios

```
├── node/                    # Ambiente Hardhat
│   ├── contracts/          # Smart contracts Solidity
│   ├── scripts/           # Scripts de deployment e gestão
│   └── test/              # Testes unitários
├── dApp/                   # Frontend React
│   ├── src/components/    # Componentes React
│   ├── src/*.json         # ABIs dos contratos
│   └── public/            # Assets estáticos
├── DAO_Test/              # Testes de governança
├── mint.py               # Script de população de dados
└── requirements.txt      # Dependências Python
```


## Como Executar

### 1. **Configurar Backend Blockchain**
```bash
cd node/
npm install
npx hardhat node  # Terminal 1 - Rede local
deploy de todos os contratos no Remix
```

### 2. **Popular Galeria com Dados**
```bash
python3 mint.py  # Executa mint automático via API
```

### 3. **Iniciar Frontend**
```bash
cd dApp/
npm install
npm start
```

### 4. **Configurar MetaMask**
- Adicionar rede local (localhost:8545)
- Importar contas de teste do Hardhat

Atenção que todos os addresses têm de ser alterados no projeto.



## Casos de Uso

### 1. **Comprar fNFTs de uma Obra**
Utilizadores podem adquirir frações de NFTs já fracionalizados, permitindo propriedade partilhada de obras valiosas:
- Navegar pela galeria e selecionar uma obra fracionada
![alt text](images/Tela_inicial.png)
- Verificar quantas frações estão disponíveis
![alt text](images/comprar.png)
- Comprar frações através de transação blockchain
- Receber tokens ERC-20 (fNFTs) que representam a propriedade parcial
![alt text](images/carteira_fnft.png)

### 2. **Comprar o NFT de uma obra (Resgate Total)**
Proprietários que detenham 100% das frações podem resgatar o NFT original:
- Acumular todas as frações (100% dos fNFTs) de uma obra
- Executar função de resgate no contrato Fractionalizer
- Os fNFTs são queimados e o NFT original é transferido
- Torna-se proprietário único da obra digital

### 3. **Fazer uma proposta de nota numa obra**
Detentores de fNFTs podem propor alterações através do sistema DAO:
- Aceder à interface DAO da obra fracionada
- Criar proposta para alterar nota/descrição no contrato Box
- Definir nova nota ou valor a ser alterado
![alt text](images/new_proposal.png)
- Submeter proposta que entra em período de votação
![alt text](images/create_proposal.png)

### 4. **Votar numa proposta**
Participação democrática na gestão de obras através de votação ponderada:
- Visualizar propostas ativas na interface DAO
- Votar "A favor", "Contra" ou "Abstém-se"
- Poder de voto proporcional à quantidade de fNFTs possuídos
- Acompanhar progresso da votação em tempo real

### 5. **Vender fNFT na marketplace**
Criação de liquidez para tokens fracionalizados através do marketplace integrado:
- Aceder ao marketplace de fNFTs através da interface
- Definir quantidade de tokens e preço por token em ETH
![alt text](images/marketplace.png)
- Aprovar e transferir fNFTs para contrato de escrow
- Receber pagamento automático quando comprado por outros utilizadores

### 6. **Vender NFT na marketplace**
Comercialização de NFTs completos no marketplace nativo:
- Listar NFT inteiro no marketplace com preço fixo em ETH
- Aprovar transferência para o contrato marketplace
- Gestão de listings ativos (cancelar se necessário)
- Receber pagamento e transferência automática ao comprador

### 7. **Comprar fNFT na marketplace**
Aquisição de frações no mercado secundário descentralizado:
- Explorar listings ativos no marketplace de fNFTs
- Escolher quantidade desejada de tokens fracionalizados
- Calcular custo total baseado no preço por token
- Executar compra e receber fNFTs com direitos de voto na DAO

### 8. **Comprar NFT na marketplace**
Aquisição de obras completas através do marketplace:
- Navegar por NFTs completos listados para venda
- Verificar histórico de propriedade e autenticidade on-chain
- Executar compra com pagamento em ETH via smart contract
- Receber propriedade completa com todos os direitos associados
![alt text](images/market.png)

---

**Desenvolvido por**: Grupo 107853_108902  
**Tecnologia**: Blockchain, dApps, NFTs, DAOs
