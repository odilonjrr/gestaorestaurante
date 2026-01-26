const fs = require('fs');
const path = require('path');

// Permite configurar o caminho do banco via variável de ambiente (útil para Volumes no Railway)
const DB_FILE = process.env.DB_FILE_PATH || path.join(__dirname, 'data.json');

// Dados iniciais padrão
const DEFAULT_DATA = {
  orders: [],
  tables: [
    { id: 1, numero: 1, status: 'Livre', capacidade: 2, observacoes: '', localizacao: 'Salão Principal' },
    { id: 2, numero: 2, status: 'Livre', capacidade: 4, observacoes: '', localizacao: 'Salão Principal' },
    { id: 3, numero: 3, status: 'Livre', capacidade: 2, observacoes: '', localizacao: 'Varanda' }
  ],
  products: [
    { id: '1', nome: 'Filé Mignon', categoria: 'Pratos Principais', preco: 89.90, estoque: true, descricao: 'Ao molho madeira', imagem: '' },
    { id: '2', nome: 'Coca Cola', categoria: 'Bebidas', preco: 6.00, estoque: true, descricao: 'Lata 350ml', imagem: '' }
  ],
  inventory: [],
  employees: [],
  settings: {
    restaurantInfo: { nome: 'RestaurantePro', cnpj: '', telefone: '', email: '', logo: '', logoBackground: '' },
    notifications: { email: true, push: true, sms: false, promo: true, whatsappClients: false },
    security: { twoFactor: false },
    theme: 'dark',
    customBackground: '', // Hex color or gradient
    primaryColor: '', // Hex color for buttons and accents
    language: 'pt-BR',
    payment: { pixKey: '', creditCardGateway: '', taxId: '' },
    bot: { apiKey: '', prompt: '' }
  }
};

class Database {
  constructor() {
    this.data = { ...DEFAULT_DATA };
    this.init();
  }

  init() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        this.save();
        console.log('Banco de dados criado com dados padrão.');
      } else {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
        
        // Garante que todas as chaves existam (caso adicione novas chaves no futuro)
        let changed = false;
        Object.keys(DEFAULT_DATA).forEach(key => {
          if (!this.data[key]) {
            this.data[key] = DEFAULT_DATA[key];
            changed = true;
          }
        });

        // Ensure settings has all default fields if it exists but is partial
        if (this.data.settings) {
             Object.keys(DEFAULT_DATA.settings).forEach(key => {
                 if (this.data.settings[key] === undefined) {
                     this.data.settings[key] = DEFAULT_DATA.settings[key];
                     changed = true;
                 } else if (typeof DEFAULT_DATA.settings[key] === 'object' && DEFAULT_DATA.settings[key] !== null) {
                    // Deep merge for nested objects like restaurantInfo
                    Object.keys(DEFAULT_DATA.settings[key]).forEach(subKey => {
                        if (this.data.settings[key][subKey] === undefined) {
                            this.data.settings[key][subKey] = DEFAULT_DATA.settings[key][subKey];
                            changed = true;
                        }
                    });
                 }
             });
        }
        
        if (changed) this.save();
        console.log('Banco de dados carregado.');
      }
    } catch (error) {
      console.error('Erro ao inicializar banco de dados:', error);
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2));
      console.log('Database saved successfully.');
    } catch (error) {
      console.error('Erro ao salvar banco de dados:', error);
    }
  }

  getSettings() {
    return this.data.settings || DEFAULT_DATA.settings;
  }

  updateSettings(newSettings) {
    this.data.settings = { ...this.data.settings, ...newSettings };
    this.save();
    return this.data.settings;
  }

  get(collection) {
    return this.data[collection] || [];
  }

  add(collection, item) {
    if (!this.data[collection]) this.data[collection] = [];
    this.data[collection].push(item);
    this.save();
    return item;
  }

  update(collection, id, updates) {
    if (!this.data[collection]) return false;
    
    let updated = false;
    this.data[collection] = this.data[collection].map(item => {
      // Comparação flexível para suportar id como string ou number
      if (item.id == id) {
        updated = true;
        return { ...item, ...updates };
      }
      return item;
    });
    
    if (updated) this.save();
    return updated;
  }

  delete(collection, id) {
    if (!this.data[collection]) return false;
    
    const initialLength = this.data[collection].length;
    this.data[collection] = this.data[collection].filter(item => item.id != id);
    
    if (this.data[collection].length !== initialLength) {
      this.save();
      return true;
    }
    return false;
  }
}

module.exports = new Database();
