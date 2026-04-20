const EventEmitter = require('events');
const fs = require('fs').promises;
const path = require('path');

class Logger extends EventEmitter {
    constructor() {
        super();
        this.logFile = path.join(__dirname, 'logs', 'app.log');
        
        // Register listeners
        this.on('info', (msg) => this.log('INFO', msg));
        this.on('warning', (msg) => this.log('WARNING', msg));
        this.on('error', (msg) => this.log('ERROR', msg));
    }

    async log(level, message) {
        const entry = `[${new Date().toISOString()}] ${level}: ${message}\n`;
        console.log(entry.trim());
        try {
            await fs.appendFile(this.logFile, entry);
        } catch (err) {
            console.error("Failed to write to log file", err);
        }
    }
}

module.exports = new Logger();

