var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate-v2');
var Schema = mongoose.Schema;
var mongoosePages = require('mongoose-pages');
// mongoose-sequence se inicializa globalmente en config/mongoose.js
var language = new Schema({
    unique_id: Number,
    name:{type: String, default: ""},
    code:{type: String, default: ""},
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }

}, {
    strict: true,
    timestamps: {
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }

});

language.plugin(mongoosePaginate);
// Aplicar autoincrement para unique_id usando mongoose-sequence
if (typeof global.AutoIncrement !== 'undefined') {
    language.plugin(global.AutoIncrement, { id: 'language_seq', inc_field: 'unique_id' });
}
mongoosePages.skip(language);
module.exports = mongoose.model('language', language);

