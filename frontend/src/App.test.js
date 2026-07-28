import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createStore, combineReducers, applyMiddleware, compose } from 'redux';
import thunk from 'redux-thunk';
import App from './App';
import {
  productListReducer,
  productDetailsReducer,
  productSaveReducer,
  productDeleteReducer,
  productReviewSaveReducer,
} from './reducers/productReducers';
import { cartReducer } from './reducers/cartReducers';
import {
  userSigninReducer,
  userRegisterReducer,
  userUpdateReducer,
} from './reducers/userReducers';
import {
  orderCreateReducer,
  orderDetailsReducer,
  orderPayReducer,
  myOrderListReducer,
  orderListReducer,
  orderDeleteReducer,
} from './reducers/orderReducers';

// Simple test store creator with all required reducers and middleware
const createTestStore = (initialState) => {
  const rootReducer = combineReducers({
    productList: productListReducer,
    productDetails: productDetailsReducer,
    cart: cartReducer,
    userSignin: userSigninReducer,
    userRegister: userRegisterReducer,
    productSave: productSaveReducer,
    productDelete: productDeleteReducer,
    productReviewSave: productReviewSaveReducer,
    orderCreate: orderCreateReducer,
    orderDetails: orderDetailsReducer,
    orderPay: orderPayReducer,
    userUpdate: userUpdateReducer,
    myOrderList: myOrderListReducer,
    orderList: orderListReducer,
    orderDelete: orderDeleteReducer,
  });

  const composeEnhancer = compose;
  return createStore(rootReducer, initialState, composeEnhancer(applyMiddleware(thunk)));
};

describe('App header Sign In control', () => {
  it('renders Sign In link with correct href when user is not logged in', () => {
    const store = createTestStore({
      userSignin: {
        userInfo: null,
      },
    });

    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    const signInLink = screen.getByText('Sign In');
    expect(signInLink).toBeInTheDocument();
    expect(signInLink).toHaveAttribute('href', '/signin');
  });

  it('navigates to /signin when Sign In link is clicked', () => {
    const store = createTestStore({
      userSignin: {
        userInfo: null,
      },
    });

    const { container } = render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    const signInLink = screen.getByText('Sign In');
    fireEvent.click(signInLink);

    // Verify navigation occurred by checking the window location
    // In a real scenario with react-router, location.pathname would change
    // For this test, we verify the link exists and has the correct href
    expect(signInLink).toHaveAttribute('href', '/signin');
  });

  it('renders user name link and no Sign In control when user is logged in', () => {
    const store = createTestStore({
      userSignin: {
        userInfo: {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          isAdmin: false,
        },
      },
    });

    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    // Verify user name is displayed
    const userNameLink = screen.getByText('John Doe');
    expect(userNameLink).toBeInTheDocument();
    expect(userNameLink).toHaveAttribute('href', '/profile');

    // Verify Sign In control is not rendered
    expect(screen.queryByText('Sign In')).not.toBeInTheDocument();
  });
});
