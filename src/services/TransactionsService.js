import Service from './Service';
import Config from "../utils/Config";

export default class TransactionsService extends Service {
  constructor(tonConnect) {
    super();

    this.tonConnect = tonConnect;
  }



  async topUp(amount) {
    await this.tonConnect.connector.restoreConnection();

    const transaction = {
      validUntil: Math.floor(Date.now() / 1000) + 60, // 60 sec
      messages: [
        {
          address: "",
          amount: amount,
          // stateInit: "base64bocblahblahblah==" // just for instance. Replace with your transaction initState or remove
        }
      ]
    }

    const result = await this.tonConnect.sendTransaction(transaction);

    return this.transport.request(`transactions/top_up`,
      { boc: result, amount, address: this.tonConnect.account.address }, () => {

    }, 'post', {withCredentials: true });
  }

}
