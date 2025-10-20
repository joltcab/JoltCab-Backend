// Clear Node.js require cache
Object.keys(require.cache).forEach(function(key) {
    if (key.includes('admin_controllers') || key.includes('admin.js')) {
        console.log('Clearing cache for:', key);
        delete require.cache[key];
    }
});
console.log('Cache cleared successfully');
