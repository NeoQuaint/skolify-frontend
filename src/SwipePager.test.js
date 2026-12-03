import React from 'react';
import {render,fireEvent,screen} from '@testing-library/react';
import SwipePager from './SwipePager';
function setup(){const next=jest.fn(),previous=jest.fn(),tap=jest.fn();render(<SwipePager onNext={next} onPrevious={previous}><div onClick={tap}>Faculty</div></SwipePager>);return {next,previous,tap,card:screen.getByText('Faculty')};}
function swipe(card,x,y=0){fireEvent.touchStart(card,{touches:[{clientX:150,clientY:100}]});fireEvent.touchMove(card,{touches:[{clientX:150+x,clientY:100+y}]});fireEvent.touchEnd(card,{touches:[],changedTouches:[{clientX:150+x,clientY:100+y}]});}
test('swipes left forward and right backward',()=>{const s=setup();swipe(s.card,-80);expect(s.next).toHaveBeenCalledTimes(1);swipe(s.card,80);expect(s.previous).toHaveBeenCalledTimes(1);});
test('vertical scroll and short movements do not change pages',()=>{const s=setup();swipe(s.card,20);swipe(s.card,60,100);expect(s.next).not.toHaveBeenCalled();expect(s.previous).not.toHaveBeenCalled();});
test('swipe suppresses accidental card click but next tap works',()=>{const s=setup();swipe(s.card,-80);fireEvent.click(s.card);expect(s.tap).not.toHaveBeenCalled();fireEvent.touchStart(s.card,{touches:[{clientX:1,clientY:1}]});fireEvent.touchEnd(s.card,{touches:[],changedTouches:[{clientX:1,clientY:1}]});fireEvent.click(s.card);expect(s.tap).toHaveBeenCalledTimes(1);});
test('cancelled gestures never navigate',()=>{const s=setup();fireEvent.touchStart(s.card,{touches:[{clientX:150,clientY:100}]});fireEvent.touchCancel(s.card);fireEvent.touchEnd(s.card,{touches:[],changedTouches:[{clientX:20,clientY:100}]});expect(s.next).not.toHaveBeenCalled();});
