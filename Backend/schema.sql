CREATE DATABASE trading_db;
USE trading_db;

CREATE TABLE users (
    User_ID INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    refresh_token TEXT,
    reset_token VARCHAR(255) NULL,
    reset_token_expiry DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wallets (
    Wallet_ID INT AUTO_INCREMENT PRIMARY KEY,
    User_ID INT NOT NULL UNIQUE,
    balance DECIMAL(15,2) DEFAULT 0.00,
    FOREIGN KEY (User_ID) REFERENCES users(User_ID) ON DELETE CASCADE 
);

CREATE TABLE positions (
    Position_ID INT AUTO_INCREMENT PRIMARY KEY,
    User_ID INT NOT NULL UNIQUE,
    symbol VARCHAR(20) NOT NULL,
    quantity DECIMAL(15,8) NOT NULL,
    avg_buy_price DECIMAL(15,2) NOT NULL,
    FOREIGN KEY (User_ID) REFERENCES users(User_ID) ON DELETE CASCADE
);

CREATE TABLE strategies (
    Strat_ID INT AUTO_INCREMENT PRIMARY KEY,
    User_ID INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    instrument VARCHAR(50),
    indicator VARCHAR(50),
    time_frame VARCHAR(20),
    performance DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('running', 'stopped') DEFAULT 'running', 
    rsi_period INT,
    over_bought INT,
    over_sold INT,
    fast_period INT,
    slow_period INT,
    FOREIGN KEY (User_ID) REFERENCES users(User_ID) ON DELETE CASCADE
);

CREATE TABLE trades (
    Trade_ID INT AUTO_INCREMENT PRIMARY KEY,
    User_ID INT NOT NULL,
    Strat_ID INT NULL,
    symbol VARCHAR(20) NOT NULL,
    action ENUM('BUY','SELL') NOT NULL,
    quantity DECIMAL(15,8) NOT NULL,
    price DECIMAL(15,2) NOT NULL,
    order_value DECIMAL(15,2) NOT NULL,
    order_type VARCHAR(20) NOT NULL,
    is_live BOOLEAN DEFAULT FALSE,
    placed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Filled', 'Pending', 'Cancelled') DEFAULT 'Pending',
    FOREIGN KEY (User_ID) REFERENCES users(User_ID) ON DELETE CASCADE,
    FOREIGN KEY (Strat_ID) REFERENCES strategies(Strat_ID) ON DELETE SET NULL
);

