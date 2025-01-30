import Service from './Service';
import Config from "../utils/Config";

export default class UsersService extends Service {

  async signUp() {

    return this.transport.request(`auth/sign_up`, {}, () => {

    }, 'post', {withCredentials: true });
  }

  getCurrent() {
    return this.transport.request(`auth/identify`, {}, (res) => res.data,
      'get', {withCredentials: true })
  }
}