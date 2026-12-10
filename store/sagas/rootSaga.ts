import { all, fork } from "redux-saga/effects";
import { authSaga } from "./authSaga";
import { keySaga } from "./keySaga";
import { keyMovementSaga } from "./keyMovementSaga";
import { commonSaga } from "./commonSaga";
import { userSaga } from "./userSaga";
import { printerSaga } from "./printerSaga";

export default function* rootSaga() {
  yield all([
    fork(authSaga),
    fork(keySaga),
    fork(keyMovementSaga),
    fork(commonSaga),
    fork(userSaga),
    fork(printerSaga),
  ]);
}