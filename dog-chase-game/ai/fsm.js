class StateMachine {
    constructor(initialState) {
        this.state = initialState;
        this.states = {};
    }

    addState(name, config) {
        this.states[name] = config;
    }

    setState(name) {
        if (this.state && this.states[this.state].onExit) {
            this.states[this.state].onExit();
        }
        this.state = name;
        if (this.states[this.state].onEnter) {
            this.states[this.state].onEnter();
        }
    }

    update(...args) {
        if (this.state && this.states[this.state].onUpdate) {
            this.states[this.state].onUpdate(...args);
        }
    }
}