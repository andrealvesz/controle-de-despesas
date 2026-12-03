let token: string | null = null;

/** Token de login usado pelo interceptor do Axios. Quem o define é o store de auth. */
export const setAuthToken = (value: string | null) => {
  token = value;
};

export const getAuthToken = () => token;
