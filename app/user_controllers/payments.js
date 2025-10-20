var User = require('mongoose').model('user');
var crypto = require('crypto');
var utils = require('../controllers/utils');
var allemails = require('../controllers/emails');
var moment = require('moment');
var nodemailer = require('nodemailer');
var Setting = require('mongoose').model('settings');
var Provider = require('mongoose').model('provider');
var Trip = require('mongoose').model('trip');
var Trip_Service = require('mongoose').model('trip_service');
var Trip_Location = require('mongoose').model('trip_location');
var Country = require('mongoose').model('country');
var City = require('mongoose').model('city');
var Card = require('mongoose').model('card');
var Wallet_history = require('mongoose').model('wallet_history');
var console = require('../controllers/console');

// Load constants
constant_json = require('config.json')('./../constants.json');
admin_messages = require('config.json')('./../admin_panel_message.json');

exports.user_payments = function (req, res, next) {
    if (typeof req.session.user != "undefined")
    {
       Wallet_history.find({user_id: req.session.user._id}).then((wallet_history) => { 
               
        Card.find({user_id: req.session.user._id, is_default: 1}).then((card) => { 

            User.findOne({_id: req.session.user._id}).then((user_detail) => { 

                Card.find({user_id: req.session.user._id, is_default: 0}).then((cards) => { 
                    Setting.findOne({}, function (err, setting_detail) {
                        res.render("payments", {Selected_card: card, Other_card: cards,
                            user_id: req.session.user._id,
                            user_detail: user_detail,wallet_history:wallet_history, stripe_public_key: setting_detail.stripe_publishable_key,
                        timezone_for_display_date: setting_detail.timezone_for_display_date, 'moment': moment});
                        delete message;
                    });
                });
            });
        });
    });
    } else
    {
        res.redirect('/login');
    }

}

exports.check_card = function (req, res) {

    Card.find({user_id: req.body.user_id}).then((card) => { 

        if (card.length == 0) {
            res.json({success: false});
        } else {
            res.json({success: true});
        }
    });
}

exports.card_type = function (req, res) {
    if (typeof req.session.user != "undefined")
    {
        var Card_number = req.body.Card_number;
        Card_number = Card_number.replace(/ /g, '')
        var creditCardType = require('credit-card-type');
        var visaCards = creditCardType(Card_number);
        res.json(visaCards[0]);
    } else
    {
        res.redirect('/login');
    }
}

exports.add_card = function (req, res) {
    if (typeof req.session.user != "undefined")
    {
        User.findOne({_id: req.session.user._id}).then((user) => { 

            Setting.findOne({}, function (err, setting_detail) {
                if (setting_detail)
                {
                    var stripe_secret_key = setting_detail.stripe_secret_key;
                    var email = user.email;
                    var stripe = require("stripe")(stripe_secret_key);
                    var payment_token = req.body.payment_token;
                    var customer = stripe.customers.create({
                        description: user.email,
                        source: payment_token // obtained with Stripe.js

                    }, function (err, customer) {
                        if (!customer) {
                            res.json({success: false, error_code: error_message.ERROR_CODE_FOR_ENTER_VALID_PAYMENT_TOKEN});
                        } else {

                            Card.find({user_id: req.session.user._id}).then((card_data) => { 
                                /*if (err || card_data.length == 0)
                                 {
                                 res.json({success: false, error_code: process.env.ERROR_CODE_FOR_PROBLEM_IN_ADD_CARD_PLEASE_RETRY});
                                 } else {*/

                                var customer_id = customer.id;
                                var card = new Card({
                                    payment_id: req.body.payment_id,
                                    user_id: req.session.user._id,
                                    token: req.body.token,
                                    last_four: req.body.last_four,
                                    type: req.body.type,
                                    payment_token: payment_token,
                                    card_type: req.body.card_type,
                                    customer_id: customer_id
                                });
                                if (card_data.length > 0) {
                                    card.is_default = costant_json.NO;
                                } else {
                                    card.is_default = constant_json.YES;
                                }
                                card.save().then(() => { 
                                        req.session.message = admin_messages.success_message_add_card;
                                        res.redirect('/payments');
                                }, (err) => {
                                    utils.error_response(err, res)
                                });
                                //}
                            });
                        }

                    });
                }
            });
        });
    } else
    {
        res.redirect('/login');
    }
};

exports.delete_card = function (req, res) {

    if (typeof req.session.user != "undefined")
    {
        Trip.find({user_id: req.session.user._id, is_pending_payments: 1}).then((trips) => { 

            if (trips.length > 0) {
                res.redirect('/payments');
            } else {

                Card.remove({_id: req.body.card_id, user_id: req.session.user._id}).then(() => { 
                        if (req.body.is_default == 1)
                        {
                            Card.findOneAndUpdate({user_id: req.session.user._id}, {is_default: constant_json.YES}).then((card) => { 

                            })
                        }
                         res.json({success: true});
                    
                });
            }
        });
    } else
    {
        res.redirect('/login');
    }
};

exports.card_selection = function (req, res) {

    if (typeof req.session.user != "undefined")
    {
        Card.findOneAndUpdate({_id: req.body.card_id, user_id: req.session.user._id}, {is_default: constant_json.YES}).then((card) => { 

            Card.findOneAndUpdate({_id: {$nin: req.body.card_id}, user_id: req.session.user._id, is_default: constant_json.YES}, {is_default: constant_json.NO}).then((card) => { 
                
                     res.json({success: true});
            });

        });
    } else
    {
        res.redirect('/login');
    }
};

// Nueva función para agregar saldo al wallet via API (Users y Providers)
exports.add_wallet_api = function (req, res) {
    var user_id = req.body.user_id;
    var card_id = req.body.card_id;
    var wallet_amount = req.body.wallet;
    var type = Number(req.body.type) || 10;
    
    console.log('=== ADD WALLET API ===');
    console.log('User ID:', user_id);
    console.log('Card ID:', card_id);
    console.log('Wallet amount:', wallet_amount);
    console.log('Type:', type);
    
    if (!user_id || !card_id || !wallet_amount) {
        return res.json({success: false, message: 'Missing required fields'});
    }
    
    // Determine if it's a user or provider based on type
    var Model = (type === 10) ? User : Provider;
    var modelName = (type === 10) ? 'User' : 'Provider';
    
    Model.findOne({_id: user_id}).then((detail) => { 
        if (!detail) {
            return res.json({success: false, message: 'User not found'});
        }

        Setting.findOne({}).then((setting_detail) => {
            if (!setting_detail || !setting_detail.stripe_secret_key) {
                return res.json({success: false, message: 'Stripe not configured'});
            }

            var stripe_secret_key = setting_detail.stripe_secret_key;
            var stripe = require("stripe")(stripe_secret_key);
            var wallet = utils.precisionRoundTwo(Number(wallet_amount));
            
            Card.findOne({_id: card_id, user_id: user_id}).then((card) => { 
                if(!card){
                    return res.json({success: false, message: 'Card not found'});
                }
                
                var customer_id = card.customer_id;
                console.log('Charging:', wallet * 100, 'cents to customer:', customer_id);
                
                stripe.charges.create({
                    amount: wallet * 100,
                    currency: detail.wallet_currency_code,
                    customer: customer_id
                }, function (err, charge) {
                    console.log('Stripe error:', err);
                    console.log('Stripe charge:', charge);
                    
                    if (err) {
                        return res.json({success: false, message: 'Stripe error: ' + err.message});
                    }
                    
                    if (charge) {
                        var total_wallet_amount = utils.addWalletHistory(type, detail.unique_id, detail._id, detail.country_id, detail.wallet_currency_code, detail.wallet_currency_code,
                                1, wallet, detail.wallet, constant_json.ADD_WALLET_AMOUNT, constant_json.ADDED_BY_CARD, "Card : " + card.last_four);

                        detail.wallet = total_wallet_amount;

                        detail.save().then(() => { 
                            res.json({success: true, message: 'Wallet amount added successfully', new_balance: total_wallet_amount});
                        }, (err) => {
                            res.json({success: false, message: 'Error saving: ' + err.message});
                        });
                    } else {
                        res.json({success: false, message: 'Charge failed'});
                    }
                });
            });
        });
    });
};

exports.user_add_wallet_amount = function (req, res, next) {
    // Redirect to API
    var user_id = req.body.user_id || (req.session.user ? req.session.user._id : null);
    var card_id = req.body.card_id;
    var wallet_amount = req.body.wallet;
    var type = Number(req.body.type) || 10;
   
    User.findOne({_id: user_id}).then((detail) => { 
        if (!detail) {
            req.session.message = "User not found";
            return res.redirect('/payments');
        }

        // Load Stripe settings from database
        Setting.findOne({}).then((setting_detail) => {
            if (!setting_detail || !setting_detail.stripe_secret_key) {
                req.session.message = "Stripe not configured. Please contact administrator.";
                return res.redirect('/payments');
            }

            var payment_id = Number(constant_json.PAYMENT_BY_STRIPE);
            try {
                payment_id = req.body.payment_id;
            } catch (error) {
                console.error(error);
            }

            switch (payment_id) {
                case Number(constant_json.PAYMENT_BY_STRIPE):
                    break;
                case Number(constant_json.PAYMENT_BY_PAYPAL):
                    break;
            }

            var stripe_secret_key = setting_detail.stripe_secret_key;
            var stripe = require("stripe")(stripe_secret_key);
            var wallet = utils.precisionRoundTwo(Number(req.body.wallet));
            
            console.log('=== ADD WALLET DEBUG ===');
            console.log('Wallet amount:', wallet);
            console.log('Card ID:', req.body.card_id);
            console.log('User ID:', user_id);
            console.log('Type:', type);
            
            Card.findOne({_id: req.body.card_id, user_id: user_id, $or: [{type: type}, {type: {$exists: false}}]}).then((card) => { 
                if(card){
                    console.log('Card found:', card.last_four);
                    
                    var customer_id = card.customer_id;
                    console.log('Customer ID:', customer_id);
                    console.log('Charging amount:', wallet * 100, 'cents');
                    
                    var charge = stripe.charges.create({
                        amount: wallet * 100, // amount in cents, again
                        currency: detail.wallet_currency_code,
                        customer: customer_id
                    }, function (err, charge) {
                        console.log('Stripe charge error:', err);
                        console.log('Stripe charge result:', charge);
                        
                        if (charge) {
                                var total_wallet_amount = utils.addWalletHistory(type, detail.unique_id, detail._id, detail.country_id, detail.wallet_currency_code, detail.wallet_currency_code,
                                        1, wallet, detail.wallet, constant_json.ADD_WALLET_AMOUNT, constant_json.ADDED_BY_CARD, "Card : " + card.last_four)

                                detail.wallet = total_wallet_amount;

                                detail.save().then(() => { 
                                        req.session.message = "Wallet Amount Added Successfully.";
                                        res.redirect('/payments');
                                    
                                }, (err) => {
                                    utils.error_response(err, res)
                                });
                            } else {
                                req.session.message = "Add wallet Failed";
                                res.redirect('/payments');
                            }
                        });
                    }else
                    {
                        req.session.message = "Please Add Card First";
                        res.redirect('/payments');
                    }
                    
                });
            }).catch((err) => {
                console.log('Error loading Stripe settings:', err);
                req.session.message = "Error loading payment configuration";
                res.redirect('/payments');
            });
        }).catch((err) => {
            console.log('Error finding user:', err);
            req.session.message = "User not found";
            res.redirect('/payments');
        });
};

//exports.user_add_wallet_amount = function (req, res, next) {
//    console.log("user_add_wallet_amount ----");
//    if (typeof req.session.user != 'undefined') {
//        User.findById(req.session.user._id, function (err, user_data) {
//            if (user_data)
//            {
//                
//                var wallet = utils.precisionRoundTwo(Number(req.body.wallet));
//                var total_wallet_amount = utils.addWalletHistory(process.env.USER_UNIQUE_NUMBER, user_data.unique_id, user_data._id, user_data.country_id, user_data.wallet_currency_code, user_data.wallet_currency_code,
//                        1, wallet, user_data.wallet, process.env.ADD_WALLET_AMOUNT, process.env.ADDED_BY_ADMIN, "By Admin")
//
//                user_data.wallet = total_wallet_amount;
//                user_data.save();
//                res.redirect('/payments');
//            } else
//            {
//                
//                res.redirect('/login');
//            }
//        })
//    } else
//    {
//        res.redirect('/login');
//    }
//};