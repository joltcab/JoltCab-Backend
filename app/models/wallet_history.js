var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate-v2');
var Schema = mongoose.Schema;
var mongoosePages = require('mongoose-pages');
// mongoose-sequence se inicializa globalmente en config/mongoose.js

var wallet_history = new Schema({
    unique_id: Number,
    user_type: Number,
    user_unique_id: Number,
    user_id: {type: Schema.Types.ObjectId},
    country_id: {type: Schema.Types.ObjectId},
    from_amount: {type: Number, default: 0},
    from_currency_code: {type: String, default: ""},
    to_currency_code: {type: String, default: ""},
    current_rate: {type: Number, default: 1},
    wallet_status: {type: Number, default: 0},
    wallet_comment_id: {type: Number, default: 1},
    wallet_description: {type: String, default: ""},

    wallet_amount: {type: Number, default: 0},
    added_wallet: {type: Number, default: 0},
    total_wallet_amount: {type: Number, default: 0},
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

wallet_history.index({user_type: 1, created_at: 1}, {background: true});


wallet_history.plugin(mongoosePaginate);
// Aplicar autoincrement para unique_id usando mongoose-sequence
if (typeof global.AutoIncrement !== 'undefined') {
    wallet_history.plugin(global.AutoIncrement, { id: 'wallet_history_seq', inc_field: 'unique_id' });
}
mongoosePages.skip(wallet_history);
module.exports = mongoose.model('wallet_history', wallet_history);

