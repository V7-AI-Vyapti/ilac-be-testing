import { AsyncLocalStorage } from 'node:async_hooks';

type SignedInUser = {
    id: string;
    email: string;
};

type RequestContextStore = {
    signedInUser?: SignedInUser;
};

type RequestContextNext = () => void;

const requestContextStorage = new AsyncLocalStorage<RequestContextStore>();

function bindRequestContext(
    _request: unknown,
    _response: unknown,
    next: RequestContextNext,
): void {
    requestContextStorage.run({}, next);
}

function rememberSignedInUser(user: SignedInUser): void {
    const store = requestContextStorage.getStore();

    if (store) {
        store.signedInUser = user;
        return;
    }

    requestContextStorage.enterWith({ signedInUser: user });
}

function getSignedInUser(): SignedInUser | undefined {
    return requestContextStorage.getStore()?.signedInUser;
}

export { bindRequestContext, getSignedInUser, rememberSignedInUser };
export type { SignedInUser };
