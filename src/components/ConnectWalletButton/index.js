import './index.css';
import Config from "../../utils/Config";
import {TonConnectUI, THEME} from "@tonconnect/ui";
import TransactionsService from "../../services/TransactionsService";

function Auth() {
  return (
    <div className="connect-wallet-button" onClick={onClick}>
        Connect wallet
    </div>
  );
}

async function onClick() {
  const tonConnect = new TonConnectUI({
    manifestUrl: Config.data.api.ton.manifestURL,
    uiPreferences: {
      theme: THEME.DARK
    },
    widgetRootId: 'root'
    // buttonRootId: 'button'
  })

  //const service = new TransactionsService(this.tonConnect);

  tonConnect.onStatusChange((status) => {
    console.log(status)
  });

  await tonConnect.openModal();
}

export default Auth;
