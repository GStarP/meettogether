import VConsole from 'vconsole';

export const initVConsole = () => {
    if (location.hash.includes('debug')) {
        new VConsole();
    }
}