import React from 'react';
import Hero from './Hero';
import Features from './Feathers';
import HowItWorks from './HowItWorks';
import FAQ from './FAQ';
import Security from './Security';
import Navbar from '../Components/Navbar';

const Home = () => {
    return (
        <>
       
        <Hero/>
        <Features/>
        <HowItWorks/>
        <Security/>
        <FAQ/>
            
        </>
    );
};

export default Home;