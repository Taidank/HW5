/* <!--
File:  script.js
GUI Assignment: HW5 Scrabble
Tai Dao, UMass Lowell Managament Information System Major, tai_dao@student.uml.edu

Javascript file to create my scrabble board and rack. Also implemented ui slidesrs instead of buttons to spice things up
it came out horrible, good idea, bad execution LOL. 

Used a basic array that holds objects : data structure. 


Sources:
https://www.w3schools.com/howto/howto_js_rangeslider.asp
https://www.w3schools.com/howto/howto_js_draggable.asp
https://code.jquery.com/ui/1.13.2/themes/le-frog/jquery-ui.css my UI theme i borrowed


Copyright (c) 2025 by Tai Dao. All rights reserved. May be freely copied or
excerpted for educational purposes with credit to the author.
updated by Tai on December 16, 2025 at 10:46 AM

-->*/

/*global variables to store data*/
let tablesData = [];
let Pieces = [];
let doubleletterscore = [6, 8];
let submittedScore = 0;

/*let the webpage load before running javascript*/
$(document).ready(function () {
  $("#reset-slider").slider({
    range: "max",
    min: 0,
    max: 100,
    value: 0,
    stop: function (_event, ui) {
      if (ui.value === 100) {
        reset();
        $("#reset-slider").slider("value", 0);
      }
    }
  });

  $("#submit-slider").slider({
    range: "max",
    min: 0,
    max: 100,
    value: 0,
    stop: function (_event, ui) {
      if (ui.value === 100) {
        submittedScore = calculateBoardScore();
        createBoard();
        ScrabbleRackCreator();
        updateScore();
        $("#submit-slider").slider("value", 0);
      }
    }
  });

  $.getJSON("HW/pieces.json", function (data) {
    Pieces = data.pieces;
    tablesData = bagCreator(Pieces);
    createBoard();
    ScrabbleRackCreator();
  });
});

/*Create our letters from the data we read in*/
function bagCreator(tableD) {
  return tableD.flatMap(td =>
    Array.from({ length: td.amount }, () => ({
      letter: td.letter,
      value: td.value
    }))
  );
}

/*Generate a tiles using a random index*/
function randomtile() {
  let randomindex = Math.floor(Math.random() * tablesData.length);
  let tile = tablesData[randomindex];
  tablesData.splice(randomindex, 1);
  return tile;
}

/*Creating the tile rack*/
function ScrabbleRackCreator() {
  let $scrabbleBag = $("#ScrabbleBag").empty();
  $("#ScrabbleBag").droppable({
    accept: ".tile",
    hoverClass: "droppable-hover",
    drop: function (_event, ui) {
      const $tile = ui.draggable;
      $(this).append($tile);
      $tile.removeClass("on-board").addClass("in-rack");
      updateScore();
      updateWord();
    }
  });

  let scrabbleBag = [];
  while (scrabbleBag.length < 7 && tablesData.length > 0) {
    let tile = randomtile();
    let imgPath = `images/letter-images/Scrabble_Tile_${tile.letter}.jpg`;
    scrabbleBag.push(tile);
    let $tile = $("<div>")
      .addClass("tile")
      .attr("dataletter", tile.letter)
      .attr("datavalue", tile.value)
      .css("background-image", `url('${imgPath}')`);

    $scrabbleBag.append($tile);

/*Making the tiles on the rack draggables*/
    $tile.draggable({
      revert: "invalid",
      stack: ".tile",
    });
  }
}

/*Creating the scrabble board*/
function createBoard(slotCount = 15) {
  const boardEl = $("#ScrabbleBoard");
  boardEl.empty();

  for (let i = 0; i < slotCount; i += 1) {
    const slot = $("<div>")
      .addClass("board-slot")
      .attr("data-slot", i);

    boardEl.append(slot);
  }
/*making the board slots accept tile draggables*/
  $(".board-slot").droppable({
    accept: ".tile",
    hoverClass: "droppable-hover",
    drop: function (_event, ui) {
      const $tile = ui.draggable;
      const $cell = $(this);
      $cell.append($tile);
      $tile.removeClass("in-rack").addClass("on-board");
      updateScore();
      updateWord();
    }
  });
}

/*reset the game when reset slider hits 100*/
function reset() {
  if (!Pieces.length) return;
  submittedScore = 0;
  tablesData = bagCreator(Pieces);
  createBoard();
  ScrabbleRackCreator();
  $("#reset-slider").slider("value", 0);
  updateScore();
  updateWord();
}

/*Keeping track of the score*/
function calculateBoardScore() {
  let wordMultiplier = 1;
  let letterTotal = 0;

  $(".board-slot").each(function () {
    const slotIndex = parseInt($(this).attr("data-slot"), 10);
    const $tile = $(this).find(".tile").first();
    if (!$tile.length) return;

    const value = parseInt($tile.attr("datavalue"), 10) || 0;
    const isDoubleLetter = doubleletterscore.includes(slotIndex);

    if (isDoubleLetter) {
      letterTotal += value * 2;
    } else {
      letterTotal += value;
    }


  });

  return letterTotal * wordMultiplier;
}

/*Whenever a user submits the score is saved*/
function updateScore() {
  const current = calculateBoardScore();
  const displayScore = submittedScore || current;
  $("#score").text(`Score: ${displayScore}`);
}

/*track what tiles is on the board*/
function wordtracker() {
  let word = "";
  const slots = $(".board-slot");
  for (let i = 0; i < slots.length; i += 1) {
    const $tile = $(slots[i]).find(".tile").first();
    if ($tile.length) {
      word += $tile.attr("dataletter");
    }
  }
  return word;
}

/*display the current word*/
function updateWord() {
  const word = wordtracker();
  $("#Word").text(`Word: ${word}`);
}
