
const errorHandler = (err, req, res, next) => {
    if(!err) return next();

    console.error('Error Logged:', err.stack || err.message);
    
    const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
    
    res.status(statusCode).json({
        error: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV !== 'production' && {stack: err.stack})
    });
};
module.exports = errorHandler;