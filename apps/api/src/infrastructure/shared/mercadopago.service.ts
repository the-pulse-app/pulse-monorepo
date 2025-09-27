// import { Injectable } from '@nestjs/common';
// import {
//   MercadoPagoConfig,
//   MerchantOrder,
//   Payment,
//   Preference,
//   OAuth,
//   PaymentRefund,
// } from 'mercadopago';
// // import configuration from '../../../../config/configuration';

// import { OAuthRequest } from 'mercadopago/dist/clients/oAuth/create/types';
// import { OAuthRefresh } from 'mercadopago/dist/clients/oAuth/refresh/types';
// import { get } from 'lodash';
// import axios from 'axios';
// import * as moment from 'moment';

// // import { MercadoPagoCreateOrderDto } from 'src/api/purchase/mercadopago/mercadopago-create-order.dto';

// @Injectable()
// export class MercadoPagoService {
//   client: MercadoPagoConfig;

//   constructor() {
//     this.client = new MercadoPagoConfig({
//       accessToken: process.env.MERCADOPAGO_TOKEN,
//     });
//   }

//   configure(accessToken = process.env.MERCADOPAGO_TOKEN) {
//     this.client = new MercadoPagoConfig({
//       accessToken,
//     });
//   }

//   async getPaymentByExternalReference(
//     externalReference: string,
//     requestAll = false,
//   ) {
//     const payments = new Payment(this.client);
//     const paymentResponse = await payments.search({
//       options: {
//         external_reference: externalReference,
//       },
//     });

//     const key = requestAll ? 'results' : 'results.0';
//     return get(paymentResponse, key, null);
//   }

//   buildBackUrls(entity: 'purchase' | 'offers') {
//     const baseUrl =
//       configuration().baseUrl + `/api/v1/${entity}/update_checkout`;
//     return {
//       success: baseUrl,
//       pending: baseUrl,
//       failure: baseUrl,
//     };
//   }

//   buildNotificationUrl(entity: 'purchase' | 'offers', client_id?: string) {
//     const baseUrl = configuration().baseUrl;
//     return (
//       baseUrl +
//       `/api/v1/${entity}/mp_notification${
//         client_id ? `?client_id=${client_id}` : ''
//       }`
//     );
//   }

//   async getPayment(paymentId: string) {
//     const payments = new Payment(this.client);
//     const payment = await payments.get({
//       id: paymentId,
//     });
//     return payment;
//   }

//   async getMerchantOrder(
//     merchantOrderId: string,
//     seller: User & {
//       mp_active_account: Account;
//     },
//   ) {
//     //Create new client since this is User bassed for swap
//     const client = new MercadoPagoConfig({
//       accessToken: seller.mp_active_account.access_token,
//     });
//     const merchantOrders = new MerchantOrder(client);
//     const merchantOrder = await merchantOrders.get({
//       merchantOrderId,
//     });
//     return merchantOrder;
//   }

//   async updatePreference(id: string, updatePreferenceRequest) {
//     const preferences = new Preference(this.client);
//     const preference = await preferences.update({
//       id,
//       updatePreferenceRequest,
//     });
//     return preference;
//   }

//   async createToken(createTokenRequest: OAuthRequest) {
//     const tokens = new OAuth(this.client);
//     const token = await tokens.create({
//       body: createTokenRequest,
//     });
//     return token;
//   }

//   async refreshToken(refreshTokenRequest: OAuthRefresh) {
//     const tokens = new OAuth(this.client);
//     const token = await tokens.refresh({
//       body: refreshTokenRequest,
//     });
//     return token;
//   }

//   async createRefund(paymentId: string) {
//     const refunds = new PaymentRefund(this.client);
//     const refund = await refunds.create({
//       payment_id: paymentId,
//     });
//     return refund;
//   }

//   /* HTTP REQUESTS THAT ARE NOT IN THE SDK*/
//   async validateSellerAccessToken(
//     access_token: string,
//     external_user_id: string | number,
//   ) {
//     const response = await axios.get(
//       `https://api.mercadolibre.com/users/${external_user_id}/applications`,
//       {
//         headers: {
//           Authorization: `Bearer ${access_token}`,
//         },
//       },
//     );
//     return response.data;
//   }

//   /* LEGACY MERCADOPAGO HELPER CALLS REFACTOR THIS PEASE OF SHIIIIT */
//   async createPreference(
//     orderData: MercadoPagoCreateOrderDto | Offer,
//     user,
//     address,
//     auto_return,
//     external_reference,
//     entity: 'purchase' | 'offers',
//     installments = 1,
//     client_id?: string,
//     interest_free_installments?: number,
//   ) {
//     const items = this.buildItems(orderData, entity);

//     const payer = this.buildPayer(user);

//     const shipments = {};

//     const body = this.buildPreference(
//       items,
//       payer,
//       shipments,
//       auto_return,
//       external_reference,
//       entity,
//       installments,
//       client_id,
//       interest_free_installments,
//     );

//     const preferences = await new Preference(this.client);

//     return await preferences.create({
//       body,
//     });
//   }

//   buildPreference(
//     items,
//     payer,
//     shipments,
//     auto_return,
//     external_reference,
//     entity: 'purchase' | 'offers',
//     installments,
//     client_id?: string,
//     interest_free_installments?: number,
//   ) {
//     const notificationURL = this.buildNotificationUrl(entity, client_id);
//     const expirationPayment = moment()
//       .add(
//         configuration().mercadopago.default.payment_expiration_minutes,
//         'minutes',
//       )
//       .toISOString();

//     const preferences = {
//       items,
//       external_reference,
//       payer,
//       shipments,
//       metadata: {
//         external_reference,
//       },
//       notification_url: notificationURL,
//       payment_methods: {
//         installments,
//         ...(interest_free_installments &&
//           interest_free_installments > 0 && {
//             installment_type: this.getInstallmentType(
//               interest_free_installments,
//             ),
//           }),
//       },
//       statement_descriptor: 'MPAGOBOMBO',
//       back_urls: null,
//       auto_return: null,
//       date_of_expiration: expirationPayment,
//     };

//     if (auto_return) {
//       const backUrls = this.buildBackUrls(entity);
//       preferences['back_urls'] = backUrls;
//       preferences['auto_return'] = 'approved';
//     }

//     if (entity === 'offers') {
//       preferences['marketplace_fee'] = items[0].unit_price * 0.15;
//       preferences['payment_methods'] = {
//         excluded_payment_types: [
//           { id: 'credit_card' },
//           { id: 'atm' },
//           { id: 'ticket' },
//           { id: 'digital_currency' },
//         ],
//       } as unknown as any;
//       // Se agrega para solo permitir compras de usuarios registrados en MP
//       preferences['purpose'] = 'wallet_purchase';

//       // Se agrega para que expire el pago en X minuto
//       preferences['expires'] = true;
//       preferences['expiration_date_from'] = moment()
//         .add(-3, 'hours')
//         .toISOString()
//         .replace('Z', '-03:00');
//       preferences['expiration_date_to'] = moment()
//         .add(-3, 'hours')
//         .add(10, 'minutes')
//         .toISOString()
//         .replace('Z', '-03:00');
//     }

//     return preferences;
//   }

//   buildPayer(user, address = null) {
//     const payer = {
//       name: user.first_name ? user.first_name.trim() : '',
//       surname: user.last_name ? user.last_name.trim() : '',
//       email: user.email,
//       phone: {
//         area_code: '',
//         number: Number(user.phone_number),
//       },
//     };

//     if (address) {
//       payer['address'] = {
//         zip_code: address.zip_code,
//         street_name: address.address,
//         street_number: address.number,
//       };
//     }

//     return payer;
//   }

//   buildItems(orderData, entity) {
//     const { total, subtotal, service } = orderData;

//     const items = [
//       {
//         id: 'tickets',
//         category_id: 'tickets',
//         title: 'Tickets',
//         description: 'Compra tickets',
//         quantity: 1,
//         currency_id: 'ARS',
//         unit_price: entity === 'purchase' ? subtotal : total,
//         category_descriptor: {
//           event_date: orderData['event_date'],
//         },
//       },
//     ];

//     if (entity === 'purchase')
//       items.push({
//         id: 'service',
//         category_id: 'service',
//         title: 'Servicio',
//         description: 'Costo Servicio',
//         quantity: 1,
//         currency_id: 'ARS',
//         unit_price: Math.round(service),
//         category_descriptor: {
//           event_date: orderData['event_date'],
//         },
//       });

//     return items;
//   }

//   getInstallmentType(interest_free_installments: number): string {
//     const installmentTypeMap = {
//       0: 'interest_free_range_none',
//       1: 'interest_free_range_2x',
//       3: 'interest_free_range_2x_3x',
//       6: 'interest_free_range_2x_6x',
//       9: 'interest_free_range_2x_9x',
//       12: 'interest_free_range_2x_12x',
//     };

//     return (
//       installmentTypeMap[interest_free_installments] ||
//       'interest_free_range_none'
//     );
//   }
// }
